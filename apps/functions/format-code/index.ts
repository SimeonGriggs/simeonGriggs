import {documentEventHandler} from '@sanity/functions'
import {createClient} from '@sanity/client'
import prettier from 'prettier'

type ContentBlock = {
  _key: string
  _type: string
  code?: string
  language?: string
}
type Projection = {_id: string; content?: ContentBlock[]}

export const handler = documentEventHandler<Projection>(
  async ({context, event}) => {
    console.log('Begin formatting code function...')

    const client = createClient({
      ...context.clientOptions,
      useCdn: false,
      apiVersion: '2025-08-21',
    })

    if (!event.data.content) {
      console.log('No content')
      return
    }

    const content = event.data.content
    const codeBlocks = content.filter((block) => block._type === 'code')

    if (!codeBlocks.length) {
      console.log('No code blocks')
      return
    }

    try {
      const formattedCodeBlocks = await Promise.all(
        codeBlocks.map(async (block) => {
          if (block._type !== 'code' || !block.code) {
            return block
          }

          try {
            // Determine parser based on language
            const parser = getParserForLanguage(block.language)
            if (!parser) return block

            // Format the code using Prettier
            const formattedCode = await prettier.format(block.code, {
              parser,
              semi: false,
              singleQuote: true,
              trailingComma: 'es5',
              printWidth: 60,
              tabWidth: 2,
              useTabs: false,
            })

            return {
              ...block,
              code: formattedCode,
            }
          } catch (formatError) {
            console.warn(
              `Failed to format code block ${block._key}:`,
              formatError,
            )
            // Return original block if formatting fails
            return block
          }
        }),
      )

      // Find changed code blocks by comparing formatted code with original code
      const changedCodeBlocks = formattedCodeBlocks.filter((formattedBlock) => {
        const originalBlock = content.find(
          (block) => block._key === formattedBlock._key,
        )
        return (
          originalBlock &&
          originalBlock._type === 'code' &&
          formattedBlock.code !== originalBlock.code
        )
      })

      if (!changedCodeBlocks.length) {
        console.log('No changed code blocks')
        return
      }

      const transaction = client.transaction()
      for (const block of changedCodeBlocks) {
        const patch = client.patch(event.data._id).set({
          [`content[_key=="${block._key}"].code`]: block.code,
        })
        transaction.patch(patch)
      }
      await transaction.commit()
      console.log(
        `Formatted ${changedCodeBlocks.length === 1 ? '1 code block' : `${changedCodeBlocks.length} code blocks`}`,
      )
    } catch (error) {
      console.error('Error formatting code blocks:', error)
      throw error
    }
  },
)

/** Undefined for languages Prettier can't format, such as `sh` and `text`. */
function getParserForLanguage(language?: string): string | undefined {
  if (!language) return 'babel'

  const languageMap: Record<string, string> = {
    typescript: 'typescript',
    tsx: 'typescript',
    ts: 'typescript',
    javascript: 'babel',
    jsx: 'babel',
    js: 'babel',
    json: 'json',
    css: 'css',
    scss: 'scss',
    less: 'less',
    html: 'html',
    vue: 'vue',
    yaml: 'yaml',
    markdown: 'markdown',
    md: 'markdown',
  }

  return languageMap[language]
}
