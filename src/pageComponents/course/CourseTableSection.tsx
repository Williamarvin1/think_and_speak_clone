import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'next-i18next';
import { NextPageWithLayout } from '~/pages/_app';
import PageTitle from '~/components/PageLayout/PageTitle';
import AppTable, {
  TableContainer,
  TableToolbar,
  TableToolbarLeft,
  TableToolbarRight,
} from '~/components/Table/AppTable';
import { useKeyword, usePage, useSorting } from '~/hook/use-table';
import { Column } from '@material-table/core';
import { CourseModel } from '~/api/model/courseModel';
import { useCallGetCourseList } from '~/api/call/seechange/callCourseApi';
import { useRouter } from 'next/router';
import styles from './CourseTableSection.module.scss';
import AppButton from '~/components/Button/AppButton';
import { iconRenderer } from '~/components/Table/Renderer/renderer';

type CourseTableSectionProps = {};

const CourseTableSection: NextPageWithLayout<CourseTableSectionProps> = () => {
  const { t } = useTranslation();
  const router = useRouter();

  const columns = useMemo(() => {
    const col: Column<CourseModel>[] = [
      {
        title: t('Name'),
        field: 'name',
        minWidth: 200,
        width: 200,
      },
      {
        title: t('Description'),
        field: 'description',
        minWidth: 200,
        width: 200,
      },
      {
        ...iconRenderer({
          icon: 'view',
          handleClick: (rowData) => {
            router.push(`/course?courseId=${rowData.id}`);
          },
        }),
      },
    ];
    return col;
  }, [t]);
  const tableRef = useRef();

  const { callGetCourseList, data, total } = useCallGetCourseList();
  const { onPageChange, tablePage, page, pageSize } = usePage(1);
  const { keyword, renderSearchBar } = useKeyword(
    t('course:table.keywordPlaceholder') as string,
  );
  const { sortBy, orderBy, onOrderCollectionChange } = useSorting(
    columns,
    tableRef,
  );

  const updateData = useCallback(async () => {
    if (typeof router.query?.id === 'string') {
      await callGetCourseList({
        keyword,
        page,
        pageSize,
        orderBy,
        sortBy,
      });
    }
  }, [
    callGetCourseList,
    keyword,
    orderBy,
    page,
    pageSize,
    router.query?.id,
    sortBy,
  ]);

  useEffect(() => {
    updateData();
  }, [updateData]);

  useEffect(() => {
    callGetCourseList({});
  }, [callGetCourseList]);

  return (
    <>
      <div className={styles.tableContainer}>
        <PageTitle title={'Course'} />
        <TableContainer>
          <TableToolbar>
            <TableToolbarLeft>{renderSearchBar}</TableToolbarLeft>
            <TableToolbarRight>
              <AppButton onClick={() => {}}>
                {t('course:table.createCourse')}
              </AppButton>
            </TableToolbarRight>
          </TableToolbar>
          <AppTable
            tableRef={tableRef}
            isLoading={false}
            onOrderCollectionChange={onOrderCollectionChange}
            onPageChange={onPageChange}
            columns={columns}
            data={data}
            page={tablePage}
            totalCount={1}
            options={{
              pageSize,
            }}
          />
        </TableContainer>
      </div>
    </>
  );
};

export default CourseTableSection;
