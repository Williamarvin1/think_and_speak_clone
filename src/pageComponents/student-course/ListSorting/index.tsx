import React, { useMemo, useRef } from 'react'
import styles from './index.module.scss'
import stylesButton from '~/styles/components/button.module.scss'
import { Flex, Dropdown } from 'antd'
import type { MenuProps } from 'antd'
import { CaretDownFilled } from '@ant-design/icons'
import { useDispatch } from 'react-redux'
import { useSelector } from 'react-redux'
import { selectCourse, courseAction } from '~/redux/course/slice'
import { optionsCourseListSorting } from '~/constant/course'

interface Props {}

const ListSorting: React.FC<Props> = ({}) => {
  const dispatch = useDispatch()
  const { sortField, sortOrder } = useSelector(selectCourse).listSorting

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
    dispatch(courseAction.updateListSorting(option.sort))
    dispatch(
      courseAction.updateListPagination({
        current: 1,
      }),
    )
    dispatch(courseAction.setState({ refreshList: true }))
  }

  return (
    <Flex
      className={styles.listSortingContainer}
      justify="flex-end"
      align="center"
    >
      <div>Sort by:</div>
      <Dropdown
        menu={{ items: menuItems, onClick: handleDropdownMenuItemClick }}
        trigger={['click']}
      >
        <button className={stylesButton['btn-link']}>
          <Flex align="center" gap={4}>
            <div>{currentOption?.label || '-'}</div>
            <CaretDownFilled style={{ color: '#3188d0', fontSize: 24 }} />
          </Flex>
        </button>
      </Dropdown>
    </Flex>
  )
}

export default ListSorting
