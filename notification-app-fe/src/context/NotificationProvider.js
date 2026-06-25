import React, { createContext, useContext, useReducer, useState, useEffect } from 'react'
import { Log } from '../logging/logger'
import { mockNotifications } from '../data/mockNotifications'

const NotificationStateContext = createContext(null)
const NotificationDispatchContext = createContext(null)

// Simple logger middleware that wraps dispatch
function withLogger(dispatch){
  return (action) => {
    // add structured log for all dispatched actions
    try{
      Log('dispatch', 'info', 'NotificationProvider', `Dispatching action ${action.type}`, { action })
    }catch(e){ console.warn('Logging failed', e) }
    const res = dispatch(action)
    try{ Log('dispatch', 'info', 'NotificationProvider', `Action applied ${action.type}`) }catch(e){}
    return res
  }
}

function reducer(state, action){
  switch(action.type){
    case 'SET_NOTIFICATIONS':
      return {...state, notifications: action.payload}
    case 'MARK_VIEWED':
      return {...state, notifications: state.notifications.map(n=> n.ID===action.payload? {...n, viewed:true}: n)}
    case 'SET_PRIORITY_N':
      return {...state, priorityN: action.payload}
    default:
      return state
  }
}

export function NotificationProvider({children}){
  const initial = { notifications: mockNotifications, priorityN: 10 }
  const [state, baseDispatch] = useReducer(reducer, initial)
  const dispatch = withLogger(baseDispatch)
  const view = useViewState()

  useEffect(()=>{
    Log('startup', 'info', 'NotificationProvider', `Loaded ${mockNotifications.length} mock notifications`)
  }, [])

  return (
    <NotificationDispatchContext.Provider value={dispatch}>
      <NotificationStateContext.Provider value={state}>
        <NotificationViewContext.Provider value={view}>
          {children}
        </NotificationViewContext.Provider>
      </NotificationStateContext.Provider>
    </NotificationDispatchContext.Provider>
  )
}

// small view context for simple navigation state
const NotificationViewContext = createContext(null)
function useViewState(){
  const [current, setCurrent] = useState('all')
  return { current, set: setCurrent, setCurrent, setView: setCurrent }
}

export function useNotifications(){
  const state = useContext(NotificationStateContext)
  const dispatch = useContext(NotificationDispatchContext)
  const view = useContext(NotificationViewContext)
  if(state===null || dispatch===null) throw new Error('useNotifications must be used inside provider')
  return { ...state, dispatch, view }
}
