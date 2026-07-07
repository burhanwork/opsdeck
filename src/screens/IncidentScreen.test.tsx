import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import { IncidentScreen } from './IncidentScreen'

describe('IncidentScreen', () => {
  test('starts in the investigating state', () => {
    render(<IncidentScreen />)
    expect(screen.getByText(/SEV-2 · INVESTIGATING/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Acknowledge · escalate/ })).toBeInTheDocument()
  })

  test('acknowledging toggles the incident state and timeline', async () => {
    const user = userEvent.setup()
    render(<IncidentScreen />)

    await user.click(screen.getByRole('button', { name: /Acknowledge · escalate/ }))

    // Severity chip and button flip to the acknowledged state.
    expect(screen.getByText(/SEV-2 · ACKNOWLEDGED/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Acknowledged ✓/ })).toBeInTheDocument()
    // A new timeline entry appears.
    expect(screen.getByText(/You acknowledged/)).toBeInTheDocument()

    // Tapping again undoes it.
    await user.click(screen.getByRole('button', { name: /Acknowledged ✓/ }))
    expect(screen.getByText(/SEV-2 · INVESTIGATING/)).toBeInTheDocument()
    expect(screen.queryByText(/You acknowledged/)).not.toBeInTheDocument()
  })
})
