import { act, renderHook } from '@testing-library/react-native';
import { useCreateTask } from '../../src/hooks/useCreateTask';
import { createTask } from '../../src/services/taskService';

type CreatedTask = {
  id: string;
  title: string;
  status: 'pending';
};

function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;

  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

jest.mock('../../src/services/taskService', () => ({
  // El servicio se aísla porque el hook debe probar su propia lógica de estado.
  // Así podemos controlar si la creación responde con éxito o con error sin depender de una API real.
  createTask: jest.fn(),
}));

const mockedCreateTask = createTask as jest.MockedFunction<typeof createTask>;

describe('useCreateTask', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @description Estado inicial del hook useCreateTask
   * @caso normal
   * @verifica Que el hook comience en estado "idle" y con la lista de tareas vacía
   */
  it('inicia con estado idle y sin tareas', async () => {
    const { result } = await renderHook(() => useCreateTask());

    expect(result.current.status).toBe('idle');
    expect(result.current.tasks).toEqual([]);
  });

  /**
   * @description Flujo completo de creación de tarea exitosa
   * @caso normal
   * @verifica Que el estado transicione de "loading" a "success" y que la tarea creada se agregue a la lista
   */
  it('pasa por loading y termina en success al crear una tarea', async () => {
    const createdTask: CreatedTask = { id: '1', title: 'Aprender hooks', status: 'pending' };
    const deferred = createDeferred<CreatedTask>();
    mockedCreateTask.mockReturnValue(deferred.promise);

    const { result } = await renderHook(() => useCreateTask());
    let submitPromise!: Promise<void>;

    await act(async () => {
      submitPromise = result.current.submit('Aprender hooks');
    });

    expect(result.current.status).toBe('loading');

    await act(async () => {
      deferred.resolve(createdTask);
      await submitPromise;
    });

    expect(mockedCreateTask).toHaveBeenCalledWith('Aprender hooks');
    expect(result.current.status).toBe('success');
    expect(result.current.tasks).toEqual([createdTask]);
  });

  /**
   * @description Flujo de creación de tarea cuando el servicio falla
   * @caso límite
   * @verifica Que el estado termine en "error" y que no se agregue ninguna tarea a la lista
   */
  it('pasa por loading y termina en error cuando la creación falla', async () => {
    const deferred = createDeferred<CreatedTask>();
    mockedCreateTask.mockReturnValue(deferred.promise);

    const { result } = await renderHook(() => useCreateTask());
    let submitPromise!: Promise<void>;

    await act(async () => {
      submitPromise = result.current.submit('Tarea fallida');
    });

    expect(result.current.status).toBe('loading');

    await act(async () => {
      deferred.reject(new Error('fallo de red'));
      await submitPromise;
    });

    expect(result.current.status).toBe('error');
    expect(result.current.tasks).toEqual([]);
  });

  /**
   * @description Eliminación de una tarea existente del estado del hook
   * @caso normal
   * @verifica Que removeTask elimine la tarea indicada de la lista de tareas
   */
  it('elimina una tarea del estado cuando removeTask se invoca', async () => {
    mockedCreateTask.mockResolvedValue({ id: '2', title: 'Segunda tarea', status: 'pending' });

    const { result } = await renderHook(() => useCreateTask());

    await act(async () => {
      await result.current.submit('Segunda tarea');
    });

    expect(result.current.tasks).toHaveLength(1);

    await act(async () => {
      result.current.removeTask('2');
    });

    expect(result.current.tasks).toEqual([]);
  });
});
