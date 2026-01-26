// utils/treeLayout.ts

import { TreeNodeData, FlattenedNode, ConnectionLine } from '@/types';

/**
 * 梳状布局引擎
 */
export class CombLayoutEngine {
  private config = {
    nodeWidth: 280,      // 节点宽度（rpx转换后的基准值）
    nodeHeight: 140,     // 节点高度
    levelIndent: 40,     // 每级缩进
    siblingGap: 20,      // 兄弟节点间距
    spouseGap: 30,       // 配偶间距
    rootGap: 60,         // 根节点之间间距
  };

  private flattenedNodes: FlattenedNode[] = [];
  private connections: ConnectionLine[] = [];
  private currentY = 0;
  private nodeMap = new Map<string, FlattenedNode>();

  /**
   * 主入口：将树形数据转换为渲染数据
   */
  layout(roots: TreeNodeData[]): { nodes: FlattenedNode[]; lines: ConnectionLine[] } {
    this.flattenedNodes = [];
    this.connections = [];
    this.currentY = 0;
    this.nodeMap.clear();

    roots.forEach((root, index) => {
      if (index > 0) {
        this.currentY += this.config.rootGap;
      }
      this.processNode(root, 0, null, [], true);
    });

    return {
      nodes: this.flattenedNodes,
      lines: this.connections,
    };
  }

  /**
   * 递归处理节点
   */
  private processNode(
    node: TreeNodeData,
    depth: number,
    parentId: string | null,
    path: string[],
    isVisible: boolean
  ): { width: number; height: number; nodeY: number } {
    const currentPath = [...path, node.id];
    const x = depth * this.config.levelIndent;
    const y = this.currentY;

    // 创建扁平化节点
    const flatNode: FlattenedNode = {
      id: node.id,
      data: { ...node, expanded: node.expanded !== false },
      depth,
      x,
      y,
      parentId: parentId || undefined,
      path: currentPath,
      isVisible,
      isLeaf: !node.children || node.children.length === 0,
    };

    this.flattenedNodes.push(flatNode);
    this.nodeMap.set(node.id, flatNode);

    // 计算配偶占用的宽度
    const spouseCount = node.spouses?.length || 0;
    const spouseTotalWidth = spouseCount > 0 
      ? spouseCount * (this.config.nodeWidth + this.config.spouseGap) 
      : 0;

    // 添加配偶连线
    if (node.spouses && spouseCount > 0) {
      let spouseX = x + this.config.nodeWidth + this.config.spouseGap;
      node.spouses.forEach((spouse, idx) => {
        this.connections.push({
          id: `spouse-${node.id}-${spouse.id}`,
          fromId: node.id,
          toId: spouse.id,
          fromX: x + this.config.nodeWidth,
          fromY: y + this.config.nodeHeight / 2,
          toX: spouseX,
          toY: y + this.config.nodeHeight / 2,
          type: 'spouse',
          style: idx === 0 ? 'solid' : 'dashed',
        });
        spouseX += this.config.nodeWidth + this.config.spouseGap;
      });
    }

    // 处理子节点
    let childrenHeight = 0;
    let maxChildWidth = 0;

    if (node.children && node.children.length > 0 && node.expanded !== false) {
      node.children.forEach((child, index) => {
        if (index > 0) {
          this.currentY += this.config.siblingGap;
        }

        const childResult = this.processNode(
          child,
          depth + 1,
          node.id,
          currentPath,
          isVisible
        );

        childrenHeight += childResult.height + (index > 0 ? this.config.siblingGap : 0);
        maxChildWidth = Math.max(maxChildWidth, childResult.width);

        // 添加父子连线
        this.connections.push({
          id: `pc-${node.id}-${child.id}`,
          fromId: node.id,
          toId: child.id,
          fromX: x + this.config.nodeWidth / 2,
          fromY: y + this.config.nodeHeight,
          toX: childResult.nodeY, // 使用子节点的X中心
          toY: childResult.nodeY,
          type: 'parent-child',
          style: 'solid',
        });

        // 修正：重新计算子节点X中心
        const childNode = this.nodeMap.get(child.id);
        if (childNode) {
          const lineIndex = this.connections.length - 1;
          this.connections[lineIndex].toX = childNode.x + this.config.nodeWidth / 2;
          this.connections[lineIndex].toY = childNode.y;
        }
      });
    } else {
      // 叶子节点
      this.currentY += this.config.nodeHeight + this.config.siblingGap;
    }

    const totalHeight = Math.max(
      this.config.nodeHeight,
      childrenHeight > 0 ? childrenHeight + this.config.nodeHeight : 0
    );

    const totalWidth = this.config.nodeWidth + spouseTotalWidth + maxChildWidth;

    return {
      width: totalWidth,
      height: totalHeight,
      nodeY: y,
    };
  }

  /**
   * 获取视口内的可见节点（虚拟滚动优化）
   */
  getVisibleNodes(
    allNodes: FlattenedNode[],
    scrollTop: number,
    viewportHeight: number,
    buffer = 200
  ): FlattenedNode[] {
    return allNodes.filter(node => {
      const nodeTop = node.y;
      const nodeBottom = node.y + this.config.nodeHeight;
      const viewportTop = scrollTop - buffer;
      const viewportBottom = scrollTop + viewportHeight + buffer;
      
      return nodeBottom >= viewportTop && nodeTop <= viewportBottom;
    });
  }

  /**
   * 查找节点
   */
  findNode(id: string): FlattenedNode | undefined {
    return this.nodeMap.get(id);
  }

  /**
   * 更新节点展开状态
   */
  toggleNode(id: string, expanded: boolean): void {
    const node = this.nodeMap.get(id);
    if (node) {
      node.data.expanded = expanded;
    }
  }
}