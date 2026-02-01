// src/types/tree.ts

/**
 * 人员数据
 */
export interface Person {
  id: string;
  name: string;
  gender: 'M' | 'F';
  birthYear?: number;
  deathYear?: number;
  photoUrl?: string;
  generation: number;
  parentId?: string;
  children: string[];
  isRoot?: boolean;
  rootOrder?: number;      // 根节点排序
}

/**
 * 树形节点
 */
export interface TreeNode {
  id: string;
  person: Person;
  x: number;
  y: number;
  depth: number;
  parent?: TreeNode;
  children: TreeNode[];
  expanded: boolean;
  visible: boolean;
  isRootNode?: boolean;    // 标记是否为根节点（用于样式）
}

/**
 * 根节点信息
 */
export interface RootInfo {
  id: string;
  name: string;
  generation: number;
  descendantCount: number;  // 后代数量
}
