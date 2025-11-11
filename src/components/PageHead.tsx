import { Helmet } from 'react-helmet-async'

interface PageHeadProps {
  title: string
  description?: string
}

export default function PageHead({ title, description }: PageHeadProps) {
  const fullTitle = `${title} | EduConnect Platform`
  
  return (
    <Helmet>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
    </Helmet>
  )
}

