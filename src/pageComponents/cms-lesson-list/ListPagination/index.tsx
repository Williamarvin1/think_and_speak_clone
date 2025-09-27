import {} from 'react'
import styles from './index.module.scss'
import { Pagination } from 'antd/lib'
import { useSelector } from 'react-redux'
import { cmsLessonActions, selectCmsLesson } from '~/redux/cmsLesson/slice'
import { useDispatch } from 'react-redux'

interface Props {}

export default function ListPagination({}: Props) {
  const dispatch = useDispatch()

  const { listPagination: pagination } = useSelector(selectCmsLesson)

  const handlePaginationChange = (page: number, pageSize: number) => {
    // console.log('handlePaginationChange', page, pageSize)
    dispatch(
      cmsLessonActions.setListPagination({
        current: page,
        pageSize: pageSize,
      }),
    )
    dispatch(cmsLessonActions.setReloadList(true))
  }

  return (
    <div className={`flex justify-end py-4`}>
      <Pagination
        hideOnSinglePage={false}
        align="center"
        current={pagination.current}
        pageSize={pagination.pageSize}
        pageSizeOptions={pagination.pageSizes}
        showSizeChanger={true}
        total={pagination.total}
        showTotal={(total, range) =>
          `${range[0]}-${range[1]} of ${total} items`
        }
        onChange={handlePaginationChange}
      />
    </div>
  )
}
