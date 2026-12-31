import {defineBlueprint, defineDocumentFunction} from '@sanity/blueprints'

export default defineBlueprint({
  resources: [
    defineDocumentFunction({
      name: 'format-code',
      event: {
        on: ['publish'],
        filter:
          "_type == 'article' && delta::changedAny(content[_type == 'code'])",
        projection: '{ _id, content }',
      },
    }),
    defineDocumentFunction({
      name: 'update-tints-readme',
      event: {
        on: ['publish'],
        filter: "_type == 'tailwind' && defined(content)",
        projection: '{ _rev, _updatedAt, content }',
      },
    }),
  ],
})
