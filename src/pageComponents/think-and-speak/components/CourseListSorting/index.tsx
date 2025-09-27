import React, { useMemo, useRef } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { Dropdown } from 'antd'
import type { MenuProps } from 'antd'
import { CaretDownFilled } from '@ant-design/icons'
import { useDispatch } from 'react-redux'
import { useSelector } from 'react-redux'
import {
  selectThinkAndSpeak,
  thinkAndSpeakActions,
} from '~/pageComponents/think-and-speak/slice'
import { optionsCourseListSorting } from '~/constant/course'

export interface ListSortingProps {}

const ListSorting: React.FC<ListSortingProps> = ({}) => {
  const dispatch = useDispatch()
  const { courseListSorting: listSorting } = useSelector(selectThinkAndSpeak)
  const { sortField, sortOrder } = listSorting

  const optionsSorting = optionsCourseListSorting
  const menuItems: MenuProps['items'] = optionsSorting.map((option) => {
    return {
      key: option.label,
      label: option.label,
    }
  })
  const currentOption = useMemo(() => {
    const option = optionsSorting.find(
      ({ sort }) =>
        sortField === sort.sortField && sortOrder === sort.sortOrder,
    )
    return option
  }, [optionsSorting, sortField, sortOrder])

  const handleDropdownMenuItemClick: MenuProps['onClick'] = ({ key }) => {
    const option = optionsSorting.find(({ label }) => label === key)
    // console.log('option', option)
    if (!option) {
      return
    }
    dispatch(thinkAndSpeakActions.updateCourseListSorting(option.sort))
    dispatch(
      thinkAndSpeakActions.updateCourseListPagination({
        current: 1,
      }),
    )
    dispatch(thinkAndSpeakActions.setState({ refreshCourseList: true }))
  }

  return (
    <div className={styles.listSortingContainer}>
      <div>Sort by:</div>
      <Dropdown
        menu={{ items: menuItems, onClick: handleDropdownMenuItemClick }}
        trigger={['click']}
      >
        <button className={stylesButton['btn-link']}>
          <div className={`flex items-center gap-1`}>
            <div>{currentOption?.label || '-'}</div>
            <CaretDownFilled style={{ color: '#3188d0', fontSize: 24 }} />
          </div>
        </button>
      </Dropdown>
    </div>
  )
}

export default ListSorting
