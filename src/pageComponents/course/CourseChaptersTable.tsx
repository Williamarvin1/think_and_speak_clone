import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'next-i18next';
import { NextPageWithLayout } from '~/pages/_app';

import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import CircleIcon from '@mui/icons-material/Circle';
import IconButton from '@mui/material/IconButton';
import { Button } from '@material-ui/core';
import Dragger from 'antd/lib/upload/Dragger';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import styles from './CoureChaptersTable.module.scss';
import { useCallGetChapterList } from '~/api/call/seechange/callCourseApi';
import { ChapterModel } from '~/api/model/chapterModel';
type CourseChaptersTableProps = {};

const CourseChaptersTable: NextPageWithLayout<
  CourseChaptersTableProps
> = () => {
  const { t } = useTranslation();
  const { callGetChapterList, data, total } = useCallGetChapterList();

  const updateData = useCallback(async () => {
    await callGetChapterList({});
  }, [callGetChapterList]);

  useEffect(() => {
    updateData();
  }, [updateData]);

  function Row(props: { row: ChapterModel }) {
    const { row } = props;
    const [open, setOpen] = useState(false);
    return (
      <React.Fragment>
        <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
          <TableCell width={'5%'}>
            <IconButton aria-label="delete" onClick={() => {}}></IconButton>
          </TableCell>
          <TableCell width={'5%'}>
            <IconButton aria-label="edit" onClick={() => {}}>
              <EditIcon />
            </IconButton>
          </TableCell>
          <TableCell>
            <IconButton
              aria-label="expand row"
              size="small"
              onClick={() => setOpen(!open)}
            >
              {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            </IconButton>
          </TableCell>
          <TableCell component="th" scope="row">
            {row.name}
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={10}>
            <Collapse in={open} timeout="auto" unmountOnExit>
              <Box sx={{ margin: 2 }}>
                <div className={styles.subtitle}>{t('course:subtitle')}</div>
                <Table size="small" aria-label="purchases">
                  <TableHead>
                    <TableRow>
                      <TableCell />
                      <TableCell />
                      <TableCell>{t('course:table.description')}</TableCell>
                      <TableCell align="left">
                        {t('course:table.uploadTemplate')}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {row.content_ids.map((content) => (
                      <TableRow key={content}>
                        <TableCell width={'5%'}>
                          <IconButton aria-label="delete" onClick={() => {}}>
                            <DeleteIcon color="error" />
                          </IconButton>
                        </TableCell>
                        <TableCell width={'5%'}>
                          <IconButton aria-label="edit" onClick={() => {}}>
                            <CircleIcon style={{ color: 'green' }} />
                          </IconButton>{' '}
                        </TableCell>
                        <TableCell component="th" scope="row">
                          {content}
                        </TableCell>
                        <TableCell align="left">
                          <Dragger
                            name="file"
                            multiple={false}
                            showUploadList={false}
                            beforeUpload={(file) => {}}
                            className={styles.uploadButton}
                          >
                            <CloudUploadIcon />
                          </Dragger>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      </React.Fragment>
    );
  }

  return (
    <div className={styles.tableContainer}>
      <TableContainer component={Paper}>
        <Table aria-label="collapsible table">
          <TableHead>
            <TableRow>
              <TableCell />
              <TableCell />
              <TableCell />
              <TableCell> {t('course:table.name')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((course, index) => (
              <Row key={`${course.id}-${index}`} row={course} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
};

export default CourseChaptersTable;
