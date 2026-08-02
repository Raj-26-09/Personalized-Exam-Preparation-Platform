import { useStudent } from '../context/StudentContext';

export function useCurrentStudent() {
  const { student, setStudent } = useStudent();
  return { student, setStudent };
}
