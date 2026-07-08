import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import type { Dispatch, ReactNode } from 'react'
import { createSeedState } from '../lib/seed'
import { loadState, saveState } from '../lib/storage'
import type { Environment, OpsState } from '../lib/types'
import type { OpsAction } from './actions'
import { opsReducer } from './reducer'

const OpsStateContext = createContext<OpsState | null>(null)
const OpsDispatchContext = createContext<Dispatch<OpsAction> | null>(null)

interface EnvValue {
  env: Environment
  setEnv: (env: Environment) => void
}
const EnvContext = createContext<EnvValue | null>(null)

function initState(): OpsState {
  return loadState() ?? createSeedState(Date.now())
}

interface OpsProviderProps {
  children: ReactNode
}

export function OpsProvider({ children }: OpsProviderProps) {
  const [state, dispatch] = useReducer(opsReducer, undefined, initState)
  const [env, setEnv] = useState<Environment>('prod')

  useEffect(() => {
    saveState(state)
  }, [state])

  const envValue = useMemo<EnvValue>(() => ({ env, setEnv }), [env])

  return (
    <OpsStateContext.Provider value={state}>
      <OpsDispatchContext.Provider value={dispatch}>
        <EnvContext.Provider value={envValue}>{children}</EnvContext.Provider>
      </OpsDispatchContext.Provider>
    </OpsStateContext.Provider>
  )
}

export function useOps(): OpsState {
  const state = useContext(OpsStateContext)
  if (!state) {
    throw new Error('useOps must be used within an OpsProvider')
  }
  return state
}

export function useOpsDispatch(): Dispatch<OpsAction> {
  const dispatch = useContext(OpsDispatchContext)
  if (!dispatch) {
    throw new Error('useOpsDispatch must be used within an OpsProvider')
  }
  return dispatch
}

export function useEnv(): EnvValue {
  const value = useContext(EnvContext)
  if (!value) {
    throw new Error('useEnv must be used within an OpsProvider')
  }
  return value
}
