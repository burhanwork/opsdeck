import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import App from './App'
import { OpsProvider } from './store/OpsProvider'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <OpsProvider>
        <App />
      </OpsProvider>
    </MemoryRouter>,
  )
}

describe('OpsDeck app', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })
  afterEach(() => {
    window.localStorage.clear()
  })

  test('renders the overview with the service grid', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { name: 'Overview' })).toBeInTheDocument()
    expect(screen.getByText('api-gateway')).toBeInTheDocument()
    expect(screen.getByText('checkout-svc')).toBeInTheDocument()
  })

  test('lists incidents and filters by severity', async () => {
    const user = userEvent.setup()
    renderAt('/incidents')
    expect(screen.getByRole('heading', { name: 'Incidents' })).toBeInTheDocument()
    expect(screen.getByText('INC-2087')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'SEV-3' }))
    expect(screen.queryByText('INC-2087')).not.toBeInTheDocument()
    expect(screen.getByText('INC-2085')).toBeInTheDocument()
  })

  test('advances an incident through its lifecycle from the detail page', async () => {
    const user = userEvent.setup()
    renderAt('/incidents/INC-2085')

    // Seeded state is acknowledged, so the next action is to mitigate.
    const advanceButton = screen.getByRole('button', { name: /Mark Mitigated/ })
    await user.click(advanceButton)

    expect(screen.getByRole('button', { name: /Mark Resolved/ })).toBeInTheDocument()

    // A new timeline event is recorded for the transition.
    const timeline = screen.getByText('Timeline').closest('.card') as HTMLElement
    expect(within(timeline).getByText('Mitigated')).toBeInTheDocument()
  })

  test('persists a postmortem edit to localStorage', async () => {
    const user = userEvent.setup()
    renderAt('/incidents/INC-2085')

    const textarea = screen.getByPlaceholderText(/Summary, root cause/)
    await user.type(textarea, 'Root cause: query planner regression.')
    await user.click(screen.getByRole('button', { name: 'Save postmortem' }))

    const raw = window.localStorage.getItem('opsdeck.state.v1') ?? ''
    expect(raw).toContain('query planner regression')
  })
})
