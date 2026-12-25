/**
 * Store the paths and their numeric ids
 *
 * Ids of removed paths are reused by later additions, so the ids stay compact.
 *
 * 存储路径及其数字 id
 *
 * 被删除路径的 id 会被后续新增复用，从而保持 id 紧凑。
 */
export class PathStore {
  private pathToIndex: Map<string, number>
  private indexToPath: string[]
  private freeSlots: number[]

  constructor() {
    this.pathToIndex = new Map()
    this.indexToPath = []
    this.freeSlots = []
  }

  /**
   * Add a path and return its id
   *
   * If the path already exists, its existing id is returned.
   *
   * 添加路径并返回其 id
   *
   * 如果路径已存在，则返回已有的 id。
   *
   * @param item - Path to add / 要添加的路径
   * @returns The id of the path / 路径的 id
   */
  addPath(item: string): number {
    const existing = this.pathToIndex.get(item)

    if (existing !== undefined) return existing

    let index: number

    if (this.freeSlots.length > 0) {
      index = this.freeSlots.pop()!
      this.indexToPath[index] = item
    } else {
      index = this.indexToPath.length
      this.indexToPath.push(item)
    }

    this.pathToIndex.set(item, index)

    return index
  }

  /**
   * Add multiple paths and return their ids
   *
   * 批量添加路径并返回它们的 id
   *
   * @param items - Paths to add / 要添加的路径
   * @returns The ids of the paths, in the same order as the input / 路径的
   *   id，顺序与输入一致
   */
  addPaths(items: string[]): number[] {
    return items.map((item) => this.addPath(item))
  }

  /**
   * Remove a path and free its id
   *
   * 移除路径并释放其 id
   *
   * @param item - Path to remove / 要移除的路径
   */
  deletePath(item: string): void {
    const index = this.pathToIndex.get(item)

    if (index !== undefined) {
      this.pathToIndex.delete(item)
      this.indexToPath[index] = ''
      this.freeSlots.push(index)
    }
  }

  /**
   * Remove all paths
   *
   * 移除所有路径
   */
  clear(): void {
    this.pathToIndex = new Map()
    this.indexToPath = []
    this.freeSlots = []
  }

  /**
   * Serialize the stored paths
   *
   * 序列化已存储的路径
   *
   * @returns A JSON string mapping ids to paths / id 到路径映射的 JSON 字符串
   */
  toJSON(): string {
    const result: Record<number, string> = {}

    for (const [path, index] of this.pathToIndex) result[index] = path

    return JSON.stringify(result)
  }
}
