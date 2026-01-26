// src/components/family-tree/tree-layout.ts
import type { Person, TreeNode, Line, RootInfo } from '@/types/tree';
import { getPersonById, getRootPersons } from '@/mock/data/persons';

export class TreeLayoutEngine {
  private config = {
    nodeWidth: 140,        // 缩小宽度
    nodeHeight: 70,        // 缩小高度
    levelGap: 80,          // 层间距
    siblingGap: 10,        // 兄弟间距
    rootGap: 60,           // 根节点间距
    horizontalGap: 60,     // 水平发散间距
  };

  private nodes: TreeNode[] = [];
  private lines: Line[] = [];

  /**
   * 构建树形布局 - 思维导图风格
   */
  buildTree(persons: Person[]): { nodes: TreeNode[]; lines: Line[]; rootInfos: RootInfo[] } {
    this.nodes = [];
    this.lines = [];

    const rootInfos = this.getRootInfos(persons);
    const rootPersons = persons
      .filter(p => p.isRoot)
      .sort((a, b) => (a.rootOrder || 0) - (b.rootOrder || 0));

    let currentY = 50; // 起始Y偏移

    rootPersons.forEach((rootPerson, rootIndex) => {
      if (rootIndex > 0) {
        currentY += this.config.rootGap;
      }

      // 计算该根节点的布局
      const layout = this.calculateSubtreeLayout(rootPerson, persons);
      
      // 根节点位置（左侧起始）
      const rootX = 30;
      const rootY = currentY + layout.leftHeight;

      // 构建节点
      this.buildNodeRecursive(
        rootPerson,
        persons,
        rootX,
        rootY,
        0,
        undefined,
        rootIndex,
        layout,
        'center'
      );

      // 更新当前Y
      const rootNodes = this.nodes.filter(n => {
        let r = n;
        while (r.parent) r = r.parent;
        return r.person.id === rootPerson.id;
      });
      currentY = Math.max(...rootNodes.map(n => n.y)) + this.config.nodeHeight + this.config.rootGap;
    });

    // 整体居中
    this.centerLayout();

    return {
      nodes: this.nodes,
      lines: this.lines,
      rootInfos,
    };
  }

  /**
   * 计算子树布局 - 预计算高度
   */
  private calculateSubtreeLayout(person: Person, allPersons: Person[]): { leftHeight: number; rightHeight: number; totalHeight: number } {
    if (!person.children || person.children.length === 0) {
      return { leftHeight: this.config.nodeHeight / 2, rightHeight: this.config.nodeHeight / 2, totalHeight: this.config.nodeHeight };
    }

    const childLayouts = person.children.map(childId => {
      const child = allPersons.find(p => p.id === childId);
      return child ? this.calculateSubtreeLayout(child, allPersons) : { leftHeight: 0, rightHeight: 0, totalHeight: 0 };
    });

    const totalChildHeight = childLayouts.reduce((sum, l) => sum + l.totalHeight, 0) + 
      (person.children.length - 1) * this.config.siblingGap;

    return {
      leftHeight: totalChildHeight / 2,
      rightHeight: totalChildHeight / 2,
      totalHeight: Math.max(this.config.nodeHeight, totalChildHeight),
    };
  }

  /**
   * 递归构建节点 - 思维导图风格（向右发散）
   */
  private buildNodeRecursive(
    person: Person,
    allPersons: Person[],
    x: number,
    y: number,
    depth: number,
    parentNode: TreeNode | undefined,
    rootIndex: number,
    layout: { leftHeight: number; rightHeight: number; totalHeight: number },
    position: 'left' | 'center' | 'right'
  ): TreeNode {
    // 检查是否已存在（避免重复）
    const existing = this.nodes.find(n => n.id === person.id);
    if (existing) return existing;

    const node: TreeNode = {
      id: person.id,
      person,
      x,
      y,
      depth,
      parent: parentNode,
      children: [],
      expanded: true,
      visible: true,
      isRootNode: depth === 0,
    };

    this.nodes.push(node);

    // 添加连线
    if (parentNode) {
      this.lines.push({
        id: `line-${parentNode.id}-${node.id}`,
        fromX: parentNode.x + this.config.nodeWidth,
        fromY: parentNode.y + this.config.nodeHeight / 2,
        toX: x,
        toY: y + this.config.nodeHeight / 2,
        type: 'parent-child',
      });
      parentNode.children.push(node);
    }

    // 处理子节点 - 垂直排列，向右发散
    if (person.children && person.children.length > 0 && node.expanded) {
      const childX = x + this.config.nodeWidth + this.config.horizontalGap;
      let currentChildY = y - layout.leftHeight + this.config.nodeHeight / 2;

      person.children.forEach((childId, index) => {
        const childPerson = allPersons.find(p => p.id === childId);
        if (!childPerson) return;

        const childLayout = this.calculateSubtreeLayout(childPerson, allPersons);
        
        const childY = currentChildY + childLayout.leftHeight - this.config.nodeHeight / 2;
        
        this.buildNodeRecursive(
          childPerson,
          allPersons,
          childX,
          childY,
          depth + 1,
          node,
          rootIndex,
          childLayout,
          'right'
        );

        currentChildY += childLayout.totalHeight + this.config.siblingGap;
      });
    }

    return node;
  }

  /**
   * 居中布局
   */
  private centerLayout(): void {
    const minX = Math.min(...this.nodes.map(n => n.x), 0);
    const minY = Math.min(...this.nodes.map(n => n.y), 0);
    
    const offsetX = -minX + 20;
    const offsetY = -minY + 20;

    this.nodes.forEach(node => {
      node.x += offsetX;
      node.y += offsetY;
    });

    this.lines.forEach(line => {
      line.fromX += offsetX;
      line.fromY += offsetY;
      line.toX += offsetX;
      line.toY += offsetY;
    });
  }

  /**
   * 切换展开/折叠 - 关键修复
   */
  toggleNode(nodeId: string, persons: Person[]): { nodes: TreeNode[]; lines: Line[] } {
    // 找到节点
    const targetNode = this.nodes.find(n => n.id === nodeId);
    if (!targetNode || targetNode.children.length === 0) {
      return { nodes: this.nodes, lines: this.lines };
    }

    // 切换状态
    targetNode.expanded = !targetNode.expanded;

    // 保存所有节点的展开状态
    const expandedMap = new Map<string, boolean>();
    this.nodes.forEach(n => {
      expandedMap.set(n.id, n.expanded);
    });

    // 重新构建整个树
    const result = this.buildTree(persons);

    // 恢复展开状态（但保持当前节点的切换）
    result.nodes.forEach(n => {
      if (n.id === nodeId) {
        n.expanded = targetNode.expanded; // 保持切换后的状态
      } else if (expandedMap.has(n.id)) {
        n.expanded = expandedMap.get(n.id)!;
      }
    });

    // 更新可见性
    this.updateVisibility(result.nodes);

    return {
      nodes: result.nodes,
      lines: result.lines,
    };
  }

  /**
   * 更新可见性
   */
  private updateVisibility(nodes: TreeNode[]): void {
    // 按深度排序，确保父节点先处理
    const sorted = [...nodes].sort((a, b) => a.depth - b.depth);
    
    sorted.forEach(node => {
      if (!node.parent) {
        node.visible = true;
      } else {
        const parentVisible = node.parent.visible;
        const parentExpanded = node.parent.expanded;
        node.visible = parentVisible && parentExpanded;
      }
    });
  }

  /**
   * 获取根节点信息
   */
  private getRootInfos(allPersons: Person[]): RootInfo[] {
    const roots = getRootPersons();
    return roots.map(root => {
      let count = 0;
      const countDescendants = (id: string) => {
        const p = getPersonById(id);
        if (!p) return;
        count++;
        p.children?.forEach(countDescendants);
      };
      countDescendants(root.id);
      return {
        id: root.id,
        name: root.name,
        generation: root.generation,
        descendantCount: count - 1,
      };
    });
  }

  getRootInfosPublic(allPersons: Person[]): RootInfo[] {
    return this.getRootInfos(allPersons);
  }
}