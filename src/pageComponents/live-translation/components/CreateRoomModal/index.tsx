import React, { useState, useMemo } from 'react'
import { Modal, Form, Input, Button, message, Tree } from 'antd'
import { useCallCreateRoom } from '~/api/call/studentPlatform/callRoomApi'
import { useSelector } from 'react-redux'
import { selectLiveTranslation } from '../../slice'
import styles from './index.module.scss'

interface CreateRoomModalProps {
  isOpen: boolean
  onClose: () => void
  onAfterOk: (roomId: string, roomName: string, studentIds: string[]) => void
}

export default function CreateRoomModal({
  isOpen,
  onClose,
  onAfterOk,
}: CreateRoomModalProps) {
  const [form] = Form.useForm()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([])
  const [searchText, setSearchText] = useState('')
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([])
  const { call: callCreateRoom } = useCallCreateRoom()

  // Get school groups from Redux store
  const { schoolGroups } = useSelector(selectLiveTranslation)

  // Create tree data structure
  const treeData = useMemo(() => {
    return schoolGroups.map((school) => {
      const totalStudents = school.students?.length || 0
      const selectedStudents = selectedKeys.filter(
        (key) =>
          typeof key === 'string' && key.startsWith(`${school.schoolId}-`),
      ).length

      return {
        title: `${school.schoolName} (${selectedStudents}/${totalStudents})`,
        key: school.schoolId!,
        children:
          school.students?.map((student) => ({
            title: student.name,
            key: `${school.schoolId}-${student.id}`,
          })) || [],
      }
    })
  }, [schoolGroups, selectedKeys])

  // Filter students based on search text
  const filteredTreeData = useMemo(() => {
    if (!searchText.trim()) {
      return treeData
    }

    const filtered = treeData
      .map((school) => {
        const filteredStudents =
          school.children?.filter(
            (student) =>
              student.title?.toLowerCase().includes(searchText.toLowerCase()) ||
              // Add email search if available in student data
              (student as any).email
                ?.toLowerCase()
                .includes(searchText.toLowerCase()),
          ) || []

        return {
          ...school,
          children: filteredStudents,
        }
      })
      .filter((school) => school.children && school.children.length > 0)

    return filtered
  }, [treeData, searchText])

  // Calculate selected students count
  const selectedStudentsCount = useMemo(() => {
    return selectedKeys.filter(
      (key) => typeof key === 'string' && key.includes('-'),
    ).length
  }, [selectedKeys])

  // Handle search input change
  const handleSearchChange = (value: string) => {
    setSearchText(value)

    // If there are filtered results, expand all parent nodes
    if (value.trim()) {
      const schoolsWithMatches = filteredTreeData.map((school) => school.key)
      setExpandedKeys(schoolsWithMatches)
    } else {
      setExpandedKeys([])
    }
  }

  // Handle tree selection
  const handleTreeCheck = (
    checkedKeys:
      | React.Key[]
      | { checked: React.Key[]; halfChecked: React.Key[] },
  ) => {
    const keys = Array.isArray(checkedKeys) ? checkedKeys : checkedKeys.checked
    setSelectedKeys(keys)
  }

  // Handle select all students
  const handleSelectAll = () => {
    const allStudentKeys = filteredTreeData.flatMap(
      (school) => school.children?.map((student) => student.key) || [],
    )
    setSelectedKeys(allStudentKeys)
  }

  // Handle deselect all students
  const handleDeselectAll = () => {
    setSelectedKeys([])
  }

  const handleSubmit = async (values: { roomName: string }) => {
    const msgKey = Date.now().toString()
    setIsSubmitting(true)

    try {
      // Extract student IDs from selected keys (format: schoolId-studentId)
      const studentIds = selectedKeys
        .filter((key) => typeof key === 'string' && key.includes('-'))
        .map((key) => (key as string).split('-')[1])

      const reqData = {
        memberIds: studentIds,
        roomName: values.roomName,
      }

      const result = await callCreateRoom(reqData)
      const { statusCode, data, error } = result ?? {}

      if (200 !== statusCode || !data?.roomId) {
        throw new Error(error?.message || 'Failed to create room')
      }

      const { roomId } = data

      // Call the afterOk callback with the created room data
      onAfterOk(roomId, values.roomName, studentIds)

      // Reset form and close modal
      form.resetFields()
      onClose()
      setSelectedKeys([])
      setSearchText('')
      setExpandedKeys([])

      message.success({
        content: 'Room created successfully!',
        key: msgKey,
      })
    } catch (error: any) {
      console.error('Create room error:', error)
      message.error({
        content: error?.message || 'Failed to create room',
        key: msgKey,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    form.resetFields()
    onClose()
    setSelectedKeys([])
    setSearchText('')
    setExpandedKeys([])
  }

  return (
    <Modal
      title="Create New Room"
      open={isOpen}
      onCancel={handleCancel}
      footer={null}
      className={styles.createRoomModal}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        className={styles.createRoomForm}
      >
        <Form.Item
          label="Room Name"
          name="roomName"
          rules={[
            { required: true, message: 'Please enter a room name' },
            { max: 50, message: 'Room name must be 50 characters or less' },
            { min: 1, message: 'Room name cannot be empty' },
          ]}
        >
          <Input
            placeholder="Enter room name (max 50 characters)"
            maxLength={50}
            showCount
            className={styles.roomNameInput}
          />
        </Form.Item>

        <Form.Item
          className={styles.studentSelectionFormItem}
          label={
            <div className={styles.studentSelectionHeader}>
              <div className={styles.labelSection}>
                <span>Invite Students</span>
                <span className={styles.selectedCount}>
                  ({selectedStudentsCount} selected)
                </span>
              </div>
              <div className={styles.searchSection}>
                <Input.Search
                  placeholder="Search by name or email"
                  value={searchText}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onSearch={handleSearchChange}
                  allowClear
                  className={styles.searchInput}
                />
              </div>
            </div>
          }
        >
          <div className={styles.selectionButtons}>
            <Button
              // type="link"
              onClick={handleSelectAll}
              className={styles.selectAllButton}
              disabled={isSubmitting}
            >
              Select All
            </Button>
            <Button
              // type="link"
              onClick={handleDeselectAll}
              className={styles.deselectAllButton}
              disabled={isSubmitting}
            >
              Deselect All
            </Button>
          </div>
          <Tree
            checkable
            treeData={filteredTreeData}
            checkedKeys={selectedKeys}
            onCheck={handleTreeCheck}
            expandedKeys={expandedKeys}
            onExpand={setExpandedKeys}
            className={styles.studentTree}
            height={300}
            showLine
          />
        </Form.Item>

        <Form.Item className={styles.formActions}>
          <div className={styles.buttonGroup}>
            <Button
              onClick={handleCancel}
              disabled={isSubmitting}
              className={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isSubmitting}
              className={styles.submitButton}
            >
              Create Room
            </Button>
          </div>
        </Form.Item>
      </Form>
    </Modal>
  )
}
