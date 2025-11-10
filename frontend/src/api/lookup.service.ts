import { BaseService } from './base.service'
import { parentService } from './parent.service'
import { schoolAdminService } from './schoolAdmin.service'

export interface NameIdPair {
  id: string
  name: string
  [key: string]: any // Allow additional fields
}

/**
 * Utility service to fetch name-ID mappings for various entities
 * This helps convert IDs to names for display purposes
 */
class LookupService extends BaseService {
  private parentsCache: Map<string, NameIdPair[]> = new Map()
  private groupsCache: Map<string, NameIdPair[]> = new Map()
  private childrenCache: Map<string, NameIdPair[]> = new Map()

  async getParentsForSchool(schoolId: string): Promise<NameIdPair[]> {
    if (this.parentsCache.has(schoolId)) {
      return this.parentsCache.get(schoolId)!
    }
    
    try {
      // This would need to be implemented in backend - for now return empty
      // In production, you'd call: GET /schools/{schoolId}/parents
      return []
    } catch (error) {
      console.error('Failed to fetch parents:', error)
      return []
    }
  }

  async getGroupsForSchool(schoolId: string): Promise<NameIdPair[]> {
    if (this.groupsCache.has(schoolId)) {
      return this.groupsCache.get(schoolId)!
    }
    
    try {
      const groups = await schoolAdminService.listGroups(schoolId)
      const nameIdPairs: NameIdPair[] = groups.map(g => ({
        id: g.id,
        name: g.name || `Group ${g.id.substring(0, 8)}`,
        ...g
      }))
      this.groupsCache.set(schoolId, nameIdPairs)
      return nameIdPairs
    } catch (error) {
      console.error('Failed to fetch groups:', error)
      return []
    }
  }

  async getChildrenForParent(parentId: string): Promise<NameIdPair[]> {
    if (this.childrenCache.has(parentId)) {
      return this.childrenCache.get(parentId)!
    }
    
    try {
      const children = await parentService.listChildren()
      const nameIdPairs: NameIdPair[] = children.map(c => ({
        id: c.id,
        name: c.name || `${c.firstName} ${c.lastName}`.trim() || 'Child',
        ...c
      }))
      this.childrenCache.set(parentId, nameIdPairs)
      return nameIdPairs
    } catch (error) {
      console.error('Failed to fetch children:', error)
      return []
    }
  }

  getNameById(items: NameIdPair[], id: string): string {
    const item = items.find(i => i.id === id)
    return item?.name || id.substring(0, 8)
  }

  clearCache(schoolId?: string) {
    if (schoolId) {
      this.parentsCache.delete(schoolId)
      this.groupsCache.delete(schoolId)
    } else {
      this.parentsCache.clear()
      this.groupsCache.clear()
      this.childrenCache.clear()
    }
  }
}

export const lookupService = new LookupService()

