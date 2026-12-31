import type CommentService from '../../plugins/blog/plugin-comment/src/client/components/CommentService.js'

declare module 'vue' {
  export interface GlobalComponents {
    CommentService: typeof CommentService
  }
}
