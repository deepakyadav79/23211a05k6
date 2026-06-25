import React from 'react'
import { Log } from '../logging/logger'
import { Card, CardContent, Typography, Button, Stack } from '@mui/material'
import { useNotifications } from '../context/NotificationProvider'

function NotificationRow({n, onMark}){
  return (
    <Card variant={n.viewed? 'outlined':'elevation'} sx={{ mb:1, background: n.viewed? '#f7f7f7':'#fff' }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between">
          <div>
            <Typography variant="subtitle2">{n.Type} — {n.Message}</Typography>
            <Typography variant="caption">{n.Timestamp}</Typography>
          </div>
          <div>
            {!n.viewed && <Button onClick={() => onMark(n.ID)}>Mark viewed</Button>}
          </div>
        </Stack>
      </CardContent>
    </Card>
  )
}

export default function AllNotifications(){
  const { notifications, dispatch } = useNotifications()

  const markViewed = (id) => dispatch({type:'MARK_VIEWED', payload:id})

  const onMark = (id) => {
    try{ Log('ui', 'info', 'AllNotifications', `User marked ${id} as viewed`) }catch(e){}
    markViewed(id)
  }

  return (
    <div>
      <Typography variant="h5" sx={{ mb:2 }}>All Notifications</Typography>
      {notifications.length===0 && <Typography>No notifications (or failed to fetch).</Typography>}
      {notifications.map(n => <NotificationRow key={n.ID} n={n} onMark={onMark} />)}
    </div>
  )
}
