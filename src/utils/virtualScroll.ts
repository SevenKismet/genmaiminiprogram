// utils/virtualScroll.ts
/**
 * 虚拟滚动管理器
 * 只渲染视口内 + 缓冲区的节点，DOM数量控制在50个以内
 */
export class VirtualScrollManager {
  private bufferSize = 5; // 上下各多渲染5个节点
  private itemHeight = 140; // 预估每个节点高度(rpx转换后)
  
  getVisibleRange(
    allItems: any[],
    scrollTop: number,
    viewportHeight: number
  ): { start: number; end: number } {
    const startIdx = Math.max(0, Math.floor(scrollTop / this.itemHeight) - this.bufferSize);
    const visibleCount = Math.ceil(viewportHeight / this.itemHeight);
    const endIdx = Math.min(
      allItems.length,
      startIdx + visibleCount + this.bufferSize * 2
    );
    
    return { start: startIdx, end: endIdx };
  }
}