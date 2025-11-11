import { useNavigate, useParams } from 'react-router-dom'
import TeacherDetail from '../../components/school/TeacherDetail'

export default function TeacherDetailModalPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  if (!id) return null
  return <TeacherDetail id={id} onClose={() => navigate('/school/teachers')} />
}


