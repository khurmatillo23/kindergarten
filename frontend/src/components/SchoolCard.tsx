import React from 'react'
import { Link } from 'react-router-dom'
import type { SchoolListItem } from '../lib/api'
import { useTranslation } from 'react-i18next'
import { Card, CardActionArea, CardContent, Chip, Tooltip, Typography } from '@mui/material'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import { motion } from 'framer-motion'

type Props = { school: SchoolListItem }

function SchoolCardBase({ school }: Props) {
  const { t } = useTranslation('common')
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <Card elevation={1} sx={{ borderRadius: 2 }}>
        <CardActionArea component={Link} to={`/schools/${school.id}`}>
          <div style={{ height: 160, background: '#e5e7eb' }} />
          <CardContent sx={{ p: 2 }}>
            <div className="flex items-center justify-between mb-1">
              <Typography variant="caption" color="text.secondary">{school.type}</Typography>
              {school.featured && (
                <Chip size="small" color="warning" variant="outlined" label={t('school.sponsored')} />
              )}
            </div>
            <Typography variant="subtitle1" fontWeight={600}>{school.name}</Typography>
            <Typography variant="body2" color="text.secondary">{school.city} · {school.district}</Typography>
            <div className="mt-2 flex items-center gap-1 text-amber-600">
              <StarRoundedIcon fontSize="small" />
              <Typography variant="body2">{(Math.random()*2+3).toFixed(1)} avg</Typography>
            </div>
            <Tooltip title={t('school.estimatedFee') || ''}>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>from {(100 + Math.floor(Math.random()*200)).toLocaleString()} UZS</Typography>
            </Tooltip>
          </CardContent>
        </CardActionArea>
      </Card>
    </motion.div>
  )
}

const SchoolCard = React.memo(SchoolCardBase, (prev, next) => prev.school.id === next.school.id && prev.school.featured === next.school.featured)
export default SchoolCard


