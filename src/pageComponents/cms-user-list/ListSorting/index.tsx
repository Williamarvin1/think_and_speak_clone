import { useMemo } from 'react'
import styles from './index.module.scss'
import { useDispatch, useSelector } from 'react-redux'
import { Button, Dropdown, MenuProps } from 'antd'
import { DownOutlined } from '@ant-design/icons'
import { cmsUserActions, selectCmsUser } from '~/redux/cmsUser/slice'
import { optionsUserListSorting } from '~/constant/cmsUser'

interface Props {}

export default function ListSorting({}: Props) {
  const dispatch = useDispatch()
  const { listSorting } = useSelector(selectCmsUser)
  const { sortField, sortOrder } = listSorting

  const optionsSorting = optionsUserListSorting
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
    dispatch(cmsUserActions.setListSorting(option.sort))
    dispatch(
      cmsUserActions.setListPagination({
        current: 1,
      }),
    )
    dispatch(cmsUserActions.setReloadList(true))
  }

  return (
    <div className={`flex justify-end items-center gap-1`}>
      <div>Sort by:</div>
      <Dropdown
        menu={{ items: menuItems, onClick: handleDropdownMenuItemClick }}
        trigger={['click']}
      >
        <Button
          type="text"
          size="small"
          icon={<DownOutlined />}
          iconPosition="end"
        >
          <div>{currentOption?.label || '-'}</div>
        </Button>
      </Dropdown>
    </div>
  )
}
