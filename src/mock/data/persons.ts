// src/mock/data/persons.ts
import type { Person } from '@/types/tree';

/**
 * 张氏家族 Mock 数据（多根节点）
 * 
 * 根节点1：张德厚（长房）
 *   └── 张大山
 *         └── 张建国
 * 
 * 根节点2：张德润（二房，移居青岛）
 *   ├── 张明远
 *   └── 张明静
 * 
 * 根节点3：张德康（三房，早夭无后）
 */

export const persons: Person[] = [
  // ==================== 根节点1：张德厚（长房）====================
  {
    id: 'p1',
    name: '张德厚',
    gender: 'M',
    birthYear: 1900,
    deathYear: 1975,
    generation: 1,
    children: ['p2'],
    isRoot: true,
    rootOrder: 1,
  },
  {
    id: 'p2',
    name: '张大山',
    gender: 'M',
    birthYear: 1925,
    deathYear: 1995,
    generation: 2,
    parentId: 'p1',
    children: ['p3'],
  },
  {
    id: 'p3',
    name: '张建国',
    gender: 'M',
    birthYear: 1950,
    generation: 3,
    parentId: 'p2',
    children: [],
  },

  // ==================== 根节点2：张德润（二房）====================
  {
    id: 'p4',
    name: '张德润',
    gender: 'M',
    birthYear: 1905,
    deathYear: 1980,
    generation: 1,
    children: ['p5', 'p6'],
    isRoot: true,
    rootOrder: 2,
  },
  {
    id: 'p5',
    name: '张明远',
    gender: 'M',
    birthYear: 1930,
    deathYear: 2005,
    generation: 2,
    parentId: 'p4',
    children: [],
  },
  {
    id: 'p6',
    name: '张明静',
    gender: 'F',
    birthYear: 1935,
    generation: 2,
    parentId: 'p4',
    children: [],
  },

  // ==================== 根节点3：张德康（三房，无后）====================
  {
    id: 'p7',
    name: '张德康',
    gender: 'M',
    birthYear: 1910,
    deathYear: 1940,
    generation: 1,
    children: [],
    isRoot: true,
    rootOrder: 3,
  },
];

/**
 * 获取所有根节点
 */
export function getRootPersons(): Person[] {
  return persons
    .filter(p => p.isRoot)
    .sort((a, b) => (a.rootOrder || 0) - (b.rootOrder || 0));
}

/**
 * 根据ID获取人员
 */
export function getPersonById(id: string): Person | undefined {
  return persons.find(p => p.id === id);
}

/**
 * Mock API：获取族谱树数据
 * @param rootIds 指定根节点ID，不传则返回所有
 */
export function fetchFamilyTree(rootIds?: string[]): Promise<Person[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (rootIds && rootIds.length > 0) {
        // 过滤指定根节点及其后代
        const result: Person[] = [];
        const addPersonAndDescendants = (personId: string) => {
          const person = getPersonById(personId);
          if (!person || result.find(p => p.id === personId)) return;
          
          result.push(person);
          person.children?.forEach(addPersonAndDescendants);
        };
        
        rootIds.forEach(addPersonAndDescendants);
        resolve(result);
      } else {
        // 返回所有
        resolve([...persons]);
      }
    }, 300);
  });
}