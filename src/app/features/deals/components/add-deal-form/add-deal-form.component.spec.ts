import { Component } from '@angular/core'
import { fireEvent, render, screen } from '@testing-library/angular'
import { AddDealFormComponent } from './add-deal-form.component'

describe('AddDealFormComponent', () => {
  @Component({
    template: '',
  })
  class HostComponent {
    submitDeal = jest.fn()
    cancel = jest.fn()
  }

  async function renderForm() {
    return render(
      `<app-add-deal-form
        (submitDeal)="submitDeal($event)"
        (cancel)="cancel()"
      />`,
      {
        wrapper: HostComponent,
        imports: [AddDealFormComponent],
      },
    )
  }

  it('shows all validation errors when submitting an empty form', async () => {
    await renderForm()

    fireEvent.click(screen.getByRole('button', { name: /add deal/i }))

    expect(screen.getByText('Deal name is required')).toBeInTheDocument()
    expect(screen.getByText('Purchase price is required')).toBeInTheDocument()
    expect(screen.getByText('Address is required')).toBeInTheDocument()
    expect(screen.getByText('NOI is required')).toBeInTheDocument()
  })

  it('updates the cap-rate preview as the user types values', async () => {
    await renderForm()

    fireEvent.input(screen.getByLabelText(/purchase price/i), {
      target: { value: '1000000' },
    })
    fireEvent.input(screen.getByLabelText(/^noi/i), {
      target: { value: '100000' },
    })

    expect(screen.getByText('10.00%')).toBeInTheDocument()
  })

  it('emits a payload when the form is valid and can be submitted', async () => {
    const { fixture } = await renderForm()
    const host = fixture.componentInstance as HostComponent

    fireEvent.input(screen.getByLabelText(/deal name/i), {
      target: { value: 'New Deal' },
    })
    fireEvent.input(screen.getByLabelText(/purchase price/i), {
      target: { value: '2000000' },
    })
    fireEvent.input(screen.getByLabelText(/address/i), {
      target: { value: '100 Market St' },
    })
    fireEvent.input(screen.getByLabelText(/^noi/i), {
      target: { value: '150000' },
    })

    fireEvent.click(screen.getByRole('button', { name: /add deal/i }))

    expect(host.submitDeal).toHaveBeenCalledWith({
      name: 'New Deal',
      purchasePrice: 2000000,
      address: '100 Market St',
      noi: 150000,
    })
  })

  it('resets the form and emits cancel when the user abandons the form', async () => {
    const { fixture } = await renderForm()
    const host = fixture.componentInstance as HostComponent

    fireEvent.input(screen.getByLabelText(/deal name/i), {
      target: { value: 'Temporary Deal' },
    })
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }))

    expect(host.cancel).toHaveBeenCalledTimes(1)
    expect(screen.getByLabelText(/deal name/i)).toHaveValue('')
  })
})
