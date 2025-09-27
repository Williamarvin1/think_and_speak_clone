import { Course } from '~/api/call/studentPlatform/callThinkAndSpeakApi'
import { ListItem } from '~/redux/course/types'

export const isCourseAccessible = (
  item: Partial<Course> | Partial<ListItem>,
) => {
  return item.isFree || item.isEnrolled
}
