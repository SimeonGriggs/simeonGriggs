import {CommentIcon} from '@sanity/icons/Comment'
import {getTweetId} from '@repo/constants'
import {defineArrayMember, defineField, defineType} from 'sanity'

import {TweetInput} from '../../components/TweetInput'

const urlField = defineField({
  name: 'url',
  title: 'Link to the post',
  type: 'url',
  validation: (rule) =>
    rule.required().custom((url) => {
      if (!url || getTweetId(url)) return true
      return 'Use a link to a post, such as https://x.com/name/status/123'
    }),
})

/** Shared by the post and the post it quotes. */
const copiedFields = [
  defineField({name: 'text', type: 'text', rows: 4}),
  defineField({name: 'publishedAt', type: 'datetime'}),
  defineField({
    name: 'author',
    type: 'object',
    fields: [
      defineField({name: 'name', type: 'string'}),
      defineField({
        name: 'handle',
        type: 'string',
        description: 'Without the @',
      }),
      defineField({name: 'avatar', type: 'image'}),
    ],
  }),
  defineField({
    name: 'media',
    type: 'array',
    of: [
      defineArrayMember({
        name: 'tweetMedia',
        type: 'object',
        fields: [
          defineField({
            name: 'kind',
            type: 'string',
            options: {list: ['photo', 'video', 'gif']},
            initialValue: 'photo',
          }),
          defineField({
            name: 'image',
            type: 'image',
            description: 'The photo, or the still shown before a video plays',
          }),
          defineField({
            name: 'video',
            type: 'file',
            options: {accept: 'video/mp4'},
            hidden: ({parent}) => parent?.kind === 'photo',
          }),
          defineField({
            name: 'alt',
            title: 'Alternative text',
            type: 'string',
          }),
        ],
        preview: {select: {title: 'kind', subtitle: 'alt', media: 'image'}},
      }),
    ],
  }),
]

export const tweetType = defineType({
  name: 'tweet',
  type: 'object',
  title: 'Post from X',
  icon: CommentIcon,
  components: {input: TweetInput},
  fieldsets: [
    {
      name: 'copy',
      title: 'Saved copy',
      description: 'What the article shows. Safe to edit.',
      options: {collapsible: true, collapsed: true},
    },
  ],
  fields: [
    urlField,
    ...copiedFields.map((field) => ({...field, fieldset: 'copy'})),
    defineField({
      name: 'quoted',
      title: 'Quoted post',
      type: 'object',
      fieldset: 'copy',
      options: {collapsible: true, collapsed: true},
      fields: [defineField({name: 'url', type: 'url'}), ...copiedFields],
    }),
  ],
  preview: {
    select: {
      name: 'author.name',
      text: 'text',
      url: 'url',
      avatar: 'author.avatar',
    },
    prepare: ({name, text, url, avatar}) => ({
      title: text || url || 'Post from X',
      subtitle: name ?? 'Only a link until you copy the post',
      media: avatar ?? CommentIcon,
    }),
  },
})
