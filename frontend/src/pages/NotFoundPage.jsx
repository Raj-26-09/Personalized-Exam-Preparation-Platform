import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <section>
      <h1 className="text-3xl font-bold">Page not found</h1>
      <Link className="mt-4 inline-block text-brand-500 hover:underline" to="/">
        Return home
      </Link>
    </section>
  )
}

export default NotFoundPage
