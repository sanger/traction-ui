import ONTRunShow from '@/views/ont/ONTRunShow.vue'
import { flushPromises, mountWithStore } from '@support/testHelper.js'
import { beforeEach, describe, it } from 'vitest'
import useRootStore from '@/stores'
import { useOntRunCreateStore } from '@/stores/ontRunCreate.js'
import OntRunFactory from '@tests/factories/OntRunFactory.js'
import OntInstrumentFactory from '@tests/factories/OntInstrumentFactory.js'

const ontRunFactoryForSingleRun = OntRunFactory({ count: 1 })
const ontInstrumentFactory = OntInstrumentFactory()

const mountComponent = (props) => {
  const plugins = [
    ({ store }) => {
      if (store.$id === 'root') {
        ;((store.api.traction.ont.instruments.get = vi
          .fn()
          .mockReturnValue(ontInstrumentFactory.responses.fetch)),
          (store.api.traction.ont.runs.find = vi.fn(
            () => ontRunFactoryForSingleRun.responses.fetch,
          )))
      }
    },
  ]
  const { wrapper, store } = mountWithStore(ONTRunShow, {
    plugins,
    props,
    createStore: () => useOntRunCreateStore(),
  })
  return { wrapper, store }
}

describe('ONTRunShow.vue', () => {
  let wrapper

  describe('new record', () => {
    beforeEach(async () => {
      ;({ wrapper } = mountComponent({ id: 'new' }))
      await flushPromises()
    })

    it('will have a back button', () => {
      expect(wrapper.find('#backToRunsButton').exists()).toBeTruthy()
    })

    it('will have a reset button', () => {
      expect(wrapper.find('#resetButton').exists()).toBeTruthy()
    })

    it('will have a create button', () => {
      expect(wrapper.find('#create').exists()).toBeTruthy()
      expect(wrapper.find('#create').element.disabled).toBe(true)
    })
  })

  describe('#runAction', () => {
    const getMessages = () => useRootStore().messages
    const cases = [
      { id: 'new', method: 'createRun', verb: 'created' },
      { id: '1', method: 'updateRun', verb: 'updated' },
    ]

    cases.forEach(({ id, method, verb }) => {
      it(`shows a success alert when the run is ${verb}`, async () => {
        const { wrapper, store } = mountComponent({ id })
        await flushPromises()
        store[method] = vi.fn().mockResolvedValue({ success: true })
        await wrapper.vm.runAction()
        expect(Object.values(getMessages())).toContainEqual(
          expect.objectContaining({
            type: 'success',
            message: `Run successfully ${verb}`,
            dataType: 'run-create-message',
          }),
        )
      })

      it(`shows an error alert when the run fails to be ${verb}`, async () => {
        const { wrapper, store } = mountComponent({ id })
        await flushPromises()
        store[method] = vi.fn().mockResolvedValue({ success: false, errors: 'boom' })
        await wrapper.vm.runAction()
        expect(Object.values(getMessages())).toContainEqual(
          expect.objectContaining({ type: 'danger', dataType: 'run-validation-message' }),
        )
      })
    })
  })

  describe('#updateRun', () => {
    beforeEach(async () => {
      ;({ wrapper } = mountComponent({ id: '1' }))
      await flushPromises()
    })

    it('contains a update run button', () => {
      expect(wrapper.find('#update')).toBeTruthy()
    })
  })
})
