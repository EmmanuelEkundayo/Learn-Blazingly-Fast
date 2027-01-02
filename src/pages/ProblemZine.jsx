import { useParams } from 'react-router'
import ZineReader from '../components/zine/ZineReader.jsx'
import ProblemStatus from '../components/lesson/ProblemStatus.jsx'
import { useProblem } from '../hooks/useProblem.js'
import { useProblemStore } from '../store/problemStore.js'
import { getProblemZineMeta } from '../utils/seo'

const titleOf = slug => useProblemStore.getState().getBySlug(slug)?.title

export default function ProblemZine() {
  const { slug } = useParams()
  const { problem, status, retry } = useProblem(slug)
  if (!problem) return <ProblemStatus slug={slug} status={status} retry={retry} />
  return <ZineReader key={problem.slug} concept={problem} titleOf={titleOf} meta={getProblemZineMeta(problem)} back={{ to: '/problems', label: 'All problems' }} />
}
