import React, { useMemo, useEffect } from 'react'
import { Typography, Stack, Button, Card, CardContent } from '@mui/material'
import { useNotifications } from '../context/NotificationProvider'
import { Log } from '../logging/logger'

function score(n, now=new Date()){
  const wt = { Placement:3, Result:2, Event:1 }
  const w = wt[n.Type] || 1
  const ts = new Date(n.Timestamp)
  const elapsed = Math.max(0, (now - ts)/1000)
  const half = 6*3600; const lam = Math.log(2)/half
  const recency = Math.exp(-lam*elapsed)
  return w * (1+recency)
}

export default function PriorityNotifications(){
  const { notifications, dispatch } = useNotifications()
  const top = useMemo(()=>{
    const arr = notifications.map(n=> ({...n, score: score(n)}))
    return arr.sort((a,b)=> b.score - a.score).slice(0,10)
  }, [notifications])

  useEffect(()=>{
    try{ Log('ui', 'info', 'PriorityNotifications', `Computed top ${top.length} items`) }catch(e){}
  }, [top])

  return (
    <div>
      <Typography variant="h5" sx={{ mb:2 }}>Priority Notifications (Top 10)</Typography>
      <Stack spacing={1}>
        {top.map(n => (
          <Card key={n.ID} sx={{ background: n.viewed? '#fafafa':'#fff' }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between">
                <div>
                  <Typography variant="subtitle1">{n.Type} — {n.Message}</Typography>
                  <Typography variant="caption">{n.Timestamp}</Typography>
                </div>
                <div>
                  <Typography variant="body2">score: {n.score.toFixed(3)}</Typography>
                </div>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </div>
  )
}
