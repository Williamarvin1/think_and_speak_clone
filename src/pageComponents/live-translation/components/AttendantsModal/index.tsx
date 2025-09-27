import React, { useCallback, useMemo, useState } from 'react'
import {
  Button,
  Modal,
  Tag,
  List,
  Typography,
  Space,
  message,
  Input,
} from 'antd'
import { DownOutlined, RightOutlined } from '@ant-design/icons'
import { useSelector, useDispatch } from 'react-redux'
import { selectLiveTranslation, liveTranslationActions } from '../../slice'
import styles from './index.module.scss'
import { useCallAddRoomMembers } from '~/api/call/studentPlatform/callRoomApi'

const { Text, Title } = Typography

export interface AttendantsModalProps {
  isOpen: boolean
  onClose: () => void
  isHost?: boolean
}

export default function AttendantsModal({
  isOpen,
  onClose,
  isHost = true,
}: AttendantsModalProps) {
  const dispatch = useDispatch()

  const { call: callAddRoomMembers } = useCallAddRoomMembers()

  // Get state from Redux store
  const {
    schoolGroups,
    attendedStudentIds,
    invitedStudentIds,
    selectedRoomId,
  } = useSelector(selectLiveTranslation)

  // State for managing collapsed school groups (default: all collapsed)
  const [collapsedSchools, setCollapsedSchools] = useState<Set<string>>(
    new Set(schoolGroups.map((school) => school.schoolId!)),
  )

  // State for search functionality
  const [searchText, setSearchText] = useState('')

  // Update collapsed state when schoolGroups change
  React.useEffect(() => {
    setCollapsedSchools(new Set(schoolGroups.map((school) => school.schoolId!)))
  }, [schoolGroups])

  // Toggle collapse state for a school
  const toggleSchoolCollapse = (schoolId: string) => {
    setCollapsedSchools((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(schoolId)) {
        newSet.delete(schoolId)
      } else {
        newSet.add(schoolId)
      }
      return newSet
    })
  }

  // Handle search input change
  const handleSearchChange = (value: string) => {
    setSearchText(value)

    if (value.trim()) {
      // Find schools with matching students
      const schoolsWithMatches = schoolGroups.filter((school) =>
        school.students?.some((student) =>
          student.name?.toLowerCase().includes(value.toLowerCase()),
        ),
      )

      // Expand schools with matches, collapse schools without matches
      setCollapsedSchools((prev) => {
        const newSet = new Set(prev)

        // Expand schools with matches
        schoolsWithMatches.forEach((school) => {
          newSet.delete(school.schoolId!)
        })

        // Collapse schools without matches
        schoolGroups.forEach((school) => {
          if (!schoolsWithMatches.includes(school)) {
            newSet.add(school.schoolId!)
          }
        })

        return newSet
      })
    } else {
      // If search is cleared, collapse all schools (default state)
      setCollapsedSchools(
        new Set(schoolGroups.map((school) => school.schoolId!)),
      )
    }
  }

  // Filter students based on search text
  const getFilteredStudents = (students: any[]) => {
    if (!searchText.trim()) {
      return students
    }
    return students.filter((student) =>
      student.name?.toLowerCase().includes(searchText.toLowerCase()),
    )
  }

  // Get filtered student count for a school
  const getFilteredStudentCount = (students: any[]) => {
    return getFilteredStudents(students).length
  }

  // Calculate counts from Redux state
  const attendantsCount = attendedStudentIds.length
  const invitedCount = invitedStudentIds.length

  // Calculate total students count
  const totalStudentsCount = schoolGroups.reduce(
    (total, school) => total + (school.students?.length || 0),
    0,
  )

  const isAllStudentsAttended = useMemo(
    () =>
      schoolGroups.every((school) =>
        school.students?.every((s) => attendedStudentIds.includes(s.id!)),
      ),
    [schoolGroups, attendedStudentIds],
  )

  const fetchAddRoomMembers = useCallback(
    async (studentIds: string[]) => {
      if (!selectedRoomId) {
        return
      }
      try {
        const reqData = {
          roomId: selectedRoomId,
          memberIds: studentIds,
        }
        const result = await callAddRoomMembers(reqData)
        const { statusCode, data, error } = result ?? {}
        if (200 !== statusCode) {
          throw new Error(error?.message)
        }
        message.info({ content: `Invitation sent` })
      } catch (err: any) {
        console.error('fetchAddRoomMembers err', err)
        message.error({
          content: err?.message || `Request failed`,
          // key: msgKey,
        })

        dispatch(liveTranslationActions.removeFromInvitedStudents(studentIds))
      }
    },
    [callAddRoomMembers, selectedRoomId, dispatch],
  )

  const handleInviteStudent = (studentId: string) => {
    const isStudentAttended = attendedStudentIds.includes(studentId)
    // const isStudentInvited = invitedStudentIds.includes(studentId)
    if (isStudentAttended) {
      return
    }
    fetchAddRoomMembers([studentId])

    dispatch(liveTranslationActions.addToInvitedStudents([studentId]))
  }

  const handleInviteAllInSchool = (schoolId: string) => {
    const school = schoolGroups.find((s) => s.schoolId === schoolId)
    const toInviteStudentIds =
      school?.students
        ?.map((s) => s.id!)
        .filter((id) => !attendedStudentIds.includes(id)) || []
    fetchAddRoomMembers(toInviteStudentIds)

    dispatch(liveTranslationActions.addToInvitedStudents(toInviteStudentIds))
  }

  const handleInviteAllStudents = () => {
    const allStudentIds = schoolGroups.reduce((acc, school) => {
      return [
        ...acc,
        ...(school.students?.map((s) => s.id!).filter(Boolean) || []),
      ]
    }, [] as string[])
    const toInviteStudentIds = allStudentIds.filter(
      (id) => !attendedStudentIds.includes(id),
    )
    fetchAddRoomMembers(toInviteStudentIds)

    dispatch(liveTranslationActions.addToInvitedStudents(toInviteStudentIds))
  }

  // Helper function to determine student status based on IDs arrays
  const getStudentStatus = (studentId: string) => {
    if (attendedStudentIds.includes(studentId)) {
      return 'attended'
    } else if (invitedStudentIds.includes(studentId)) {
      return 'invited'
    } else {
      return 'not_invited'
    }
  }

  return (
    <Modal
      title={
        <Space>
          <Text>Attendant ({attendantsCount})</Text>
          <Text type="secondary">Invited ({invitedCount})</Text>
        </Space>
      }
      open={isOpen}
      onCancel={onClose}
      footer={null}
      className={styles.attendantsModal}
    >
      <div className={styles.modalContent}>
        {/* Global Invite All Button - Only show for host */}
        {isHost && (
          <div className={styles.globalActions}>
            <Button
              type="primary"
              onClick={handleInviteAllStudents}
              className={styles.inviteAllButton}
              disabled={isAllStudentsAttended}
            >
              Invite All Students ({totalStudentsCount})
            </Button>
          </div>
        )}

        {/* Search Input */}
        <div className={styles.searchContainer}>
          <Input.Search
            placeholder="Search students by name..."
            value={searchText}
            onChange={(e) => handleSearchChange(e.target.value)}
            onSearch={handleSearchChange}
            allowClear
            className={styles.searchInput}
          />
        </div>

        {schoolGroups.map((school) => {
          const isAllStudentsAttended = school.students?.every((s) =>
            attendedStudentIds.includes(s.id!),
          )
          const isCollapsed = collapsedSchools.has(school.schoolId!)
          return (
            <div key={school.schoolId} className={styles.classGroup}>
              <div className={styles.classHeader}>
                <div
                  className={styles.classTitleContainer}
                  onClick={() => toggleSchoolCollapse(school.schoolId!)}
                >
                  {isCollapsed ? (
                    <RightOutlined className={styles.collapseIcon} />
                  ) : (
                    <DownOutlined className={styles.collapseIcon} />
                  )}
                  <Title level={5} className={styles.className}>
                    {school.schoolName} (
                    {getFilteredStudentCount(school.students || [])})
                  </Title>
                </div>
                {isHost &&
                  !isAllStudentsAttended &&
                  getFilteredStudentCount(school.students || []) > 0 && (
                    <Button
                      type="default"
                      size="small"
                      onClick={() => handleInviteAllInSchool(school.schoolId!)}
                      className={styles.inviteClassButton}
                    >
                      Invite All in School
                    </Button>
                  )}
              </div>
              {!isCollapsed && (
                <List
                  size="small"
                  dataSource={getFilteredStudents(school.students || [])}
                  renderItem={(student) => {
                    const studentStatus = getStudentStatus(student.id!)
                    return (
                      <List.Item
                        className={styles.studentItem}
                        actions={
                          isHost
                            ? [
                                studentStatus !== 'attended' && (
                                  <Button
                                    key="invite"
                                    type="link"
                                    size="small"
                                    onClick={() =>
                                      handleInviteStudent(student.id!)
                                    }
                                    className={styles.inviteButton}
                                  >
                                    {studentStatus === 'invited'
                                      ? 'Re-invite'
                                      : 'Invite'}
                                  </Button>
                                ),
                              ].filter(Boolean)
                            : []
                        }
                      >
                        <List.Item.Meta
                          title={
                            <Space>
                              <Text>{student.name}</Text>
                              {studentStatus === 'attended' && (
                                <Tag color="green" className={styles.statusTag}>
                                  Attended
                                </Tag>
                              )}
                              {studentStatus === 'invited' && (
                                <Tag
                                  color="orange"
                                  className={styles.statusTag}
                                >
                                  Invited
                                </Tag>
                              )}
                            </Space>
                          }
                        />
                      </List.Item>
                    )
                  }}
                />
              )}
            </div>
          )
        })}
      </div>
    </Modal>
  )
}
