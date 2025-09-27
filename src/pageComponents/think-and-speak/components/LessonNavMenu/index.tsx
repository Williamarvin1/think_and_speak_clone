import React, { useEffect, useRef } from 'react'
import styles from './index.module.scss'
import { CaretLeftFilled, CaretRightFilled } from '@ant-design/icons'
import classNames from 'classnames'
import { Tooltip } from 'antd'
import { useSelector } from 'react-redux'
import { selectThinkAndSpeak } from '../../slice'
import { useScrollSpace } from '~/hooks/useScrollSpace'

export interface LessonNavMenuProps {
  lessonList: any[]
  onLessonNavMenuItemClick: (lessonId: number, lesson: any) => void
}

const LessonNavMenu: React.FC<LessonNavMenuProps> = (props) => {
  const { lessonList, onLessonNavMenuItemClick } = props

  const { practicingLessonId } = useSelector(selectThinkAndSpeak)

  const currentLessonId = practicingLessonId

  const { containerRef, scrollInfo, checkScrollSpace } =
    useScrollSpace<HTMLDivElement>()
  // const elemNavMenuMainRef = useRef<HTMLDivElement>(null)
  const elemNavMenuMainRef = containerRef

  const isNavMenuPrevDisabled = !scrollInfo.canScrollLeft
  const isNavMenuNextDisabled = !scrollInfo.canScrollRight

  const handleNavMenuPrevClick = () => {
    console.log('handleNavMenuPrevClick')
    const elemNavMenuMain = elemNavMenuMainRef.current
    if (!elemNavMenuMain) {
      return
    }
    if (isNavMenuPrevDisabled) {
      return
    }
    const menuContainerWidth = elemNavMenuMain.clientWidth
    const scrollLeft = elemNavMenuMain.scrollLeft
    const menuItems = elemNavMenuMain.querySelectorAll(
      `.${styles.lessonNavMenuItem}`,
    )
    const menuItemWidth =
      Array.from(menuItems).reduce((acc, item) => acc + item.clientWidth, 0) /
      menuItems.length
    const scrollLeftNew = scrollLeft - menuItemWidth * 1.5
    elemNavMenuMain.scrollTo({
      left: scrollLeftNew,
      behavior: 'smooth',
    })
  }
  const handleNavMenuNextClick = () => {
    console.log('handleNavMenuNextClick')
    const elemNavMenuMain = elemNavMenuMainRef.current
    if (!elemNavMenuMain) {
      return
    }
    if (isNavMenuNextDisabled) {
      return
    }
    const menuContainerWidth = elemNavMenuMain.clientWidth
    const scrollLeft = elemNavMenuMain.scrollLeft
    const menuItems = elemNavMenuMain.querySelectorAll(
      `.${styles.lessonNavMenuItem}`,
    )
    const menuItemWidth =
      Array.from(menuItems).reduce((acc, item) => acc + item.clientWidth, 0) /
      menuItems.length
    const scrollLeftNew = scrollLeft + menuItemWidth * 1.5
    elemNavMenuMain.scrollTo({
      left: scrollLeftNew,
      behavior: 'smooth',
    })
  }

  // keep lesson in view when change lesson
  useEffect(() => {
    if (!currentLessonId) {
      return
    }
    const elemNavMenuMain = elemNavMenuMainRef.current
    if (elemNavMenuMain) {
      const lessonItem = elemNavMenuMain.querySelector(
        `[data-id="${currentLessonId}"]`,
      )
      if (lessonItem) {
        lessonItem.scrollIntoView({
          behavior: 'smooth',
          inline: 'center',
        })
      }
    }
  }, [currentLessonId])

  return (
    <div className={styles.lessonNavMenu}>
      <div className={styles.lessonNavMenuHeading}>
        <div
          className={classNames(styles.lessonNavMenuAction, {
            [styles.disabled]: isNavMenuPrevDisabled,
          })}
          onClick={handleNavMenuPrevClick}
        >
          <CaretLeftFilled className={`relative -left-[1px]`} />
        </div>
      </div>
      <div className={styles.lessonNavMenuMain} ref={containerRef}>
        {lessonList.map((lesson) => {
          const isLocked = lesson.isLocked
          const isActive = currentLessonId === lesson.id
          // const shortNameBySeparator =
          //   lesson.name?.split(/[:-]/)[0]
          // const isSeparatorExist =
          //   shortNameBySeparator !== lesson.name
          // const shortName = capitalize(
          //   isSeparatorExist
          //     ? shortNameBySeparator
          //     : lesson.name?.split(/\s+/)[0],
          // )
          const shortName = lesson.shortName || lesson.name

          const tooltipTitle = isLocked
            ? `Unlock this lesson by completing all tasks in the earlier ones — keep going!`
            : lesson.name
          return (
            <React.Fragment key={lesson.id}>
              <Tooltip title={tooltipTitle}>
                <div
                  className={classNames(styles.lessonNavMenuItem, {
                    [styles.active]: isActive,
                    [styles.disabled]: isLocked,
                  })}
                  data-id={lesson.id}
                  onClick={() =>
                    !isLocked && onLessonNavMenuItemClick(lesson.id, lesson)
                  }
                >
                  {shortName}
                </div>
              </Tooltip>
            </React.Fragment>
          )
        })}
      </div>
      <div className={styles.lessonNavMenuTrailing}>
        <div
          className={classNames(styles.lessonNavMenuAction, {
            [styles.disabled]: isNavMenuNextDisabled,
          })}
          onClick={handleNavMenuNextClick}
        >
          <CaretRightFilled className={`relative left-[1px]`} />
        </div>
      </div>
    </div>
  )
}

export default LessonNavMenu
