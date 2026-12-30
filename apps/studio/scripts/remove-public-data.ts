/**
 * One-off clean-up of the public production dataset.
 *
 * Run from apps/studio. With no options it only reports what it would change:
 *   pnpm exec sanity exec scripts/remove-public-data.ts --with-user-token
 *
 * Apply one or both changes:
 *   pnpm exec sanity exec scripts/remove-public-data.ts --with-user-token -- --emails --playbooks
 *
 * Documents are backed up to your home folder, outside this public repository,
 * before anything changes. The backup contains personal data: store it safely.
 */
import {mkdtemp, readFile, writeFile} from 'node:fs/promises'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {getCliClient} from 'sanity/cli'

type Doc = {_id: string; _rev: string; _type: string}

const args = process.argv.slice(2)
const client = getCliClient({apiVersion: '2025-09-13'}).withConfig({
  useCdn: false,
  perspective: 'raw',
})

async function run() {
  const [comments, playbooks] = await Promise.all([
    client.fetch<Doc[]>('*[_type == "comment" && defined(email)]'),
    client.fetch<Doc[]>('*[_type == "playbook"]'),
  ])
  console.log(`Comments with an email: ${comments.length}`)
  console.log(`Prompt Playbook documents: ${playbooks.length}`)

  const strip = args.includes('--emails') ? comments : []
  const remove = args.includes('--playbooks') ? playbooks : []
  if (strip.length + remove.length === 0) {
    console.log('Nothing changed. Add -- --emails and/or --playbooks to apply.')
    return
  }

  const folder = await mkdtemp(join(homedir(), 'sanity-backup-'))
  const file = join(folder, 'documents.json')
  await writeFile(file, JSON.stringify([...strip, ...remove], null, 2), {
    mode: 0o600,
  })
  const saved = JSON.parse(await readFile(file, 'utf8')) as Doc[]
  if (saved.length !== strip.length + remove.length) {
    throw new Error('Backup is incomplete. Nothing was changed.')
  }
  console.log(`Backup saved to ${file}`)

  const transaction = client.transaction()
  for (const {_id, _rev} of strip) {
    transaction.patch(_id, (patch) => patch.ifRevisionId(_rev).unset(['email']))
  }
  for (const {_id} of remove) transaction.delete(_id)
  await transaction.commit({visibility: 'sync'})

  const left = await client.fetch<{emails: number; playbooks: number}>(
    '{"emails": count(*[_type == "comment" && defined(email)]), "playbooks": count(*[_type == "playbook"])}',
  )
  console.log(
    `Done. Remaining: ${left.emails} emails, ${left.playbooks} playbooks.`,
  )
}

run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
