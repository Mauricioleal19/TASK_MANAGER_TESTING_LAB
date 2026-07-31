import { fetchTasks, createTask } from '../../src/services/taskService';
import { Task } from '../../src/types';

// Agrupa todas las pruebas relacionadas con taskService bajo un mismo bloque.
describe('taskService', () => {
  // Sub-grupo de pruebas específico para la función fetchTasks.
  describe('fetchTasks', () => {
    // Después de cada prueba, restaura los mocks para que no se filtren entre tests.
    afterEach(() => {
      jest.restoreAllMocks(); // Elimina implementaciones simuladas de fetch creadas con spyOn.
    });

    /**
     * @description Obtiene la lista de tareas desde la API cuando la respuesta es exitosa
     * @caso normal
     * @verifica Que fetchTasks retorne exactamente los datos entregados por la API cuando res.ok es true
     */
    it('devuelve la lista de tareas cuando la respuesta es exitosa', async () => {
      const mockTasks: Task[] = [
        { id: '1', title: 'Comprar leche', status: 'pending' },
      ];
      jest.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => mockTasks,
      } as Response);

      const result = await fetchTasks();

      expect(result).toEqual(mockTasks);
    });

    /**
     * @description Manejo de una respuesta fallida de la API (res.ok = false)
     * @caso límite
     * @verifica Que fetchTasks rechace la promesa con el mensaje "Error al obtener las tareas"
     */
    it('lanza un error cuando la respuesta de la API no es exitosa', async () => {
      jest.spyOn(global, 'fetch').mockResolvedValue({
        ok: false,
        json: async () => ({}),
      } as Response);

      await expect(fetchTasks()).rejects.toThrow('Error al obtener las tareas');
    });
  });

  // Sub-grupo de pruebas específico para la función createTask.
  describe('createTask', () => {
    /**
     * @description Creación de una tarea con un título válido
     * @caso normal
     * @verifica Que la tarea creada tenga el título indicado, estado "pending" y un id de tipo string
     */
    it('crea una tarea con el título proporcionado y estado "pending"', async () => {
      const result = await createTask('Estudiar React Native');

      expect(result.title).toBe('Estudiar React Native');
      expect(result.status).toBe('pending');
      expect(typeof result.id).toBe('string');
    });

    /**
     * @description Creación de una tarea con título vacío
     * @caso límite
     * @verifica Que createTask no valide el título y mantenga el estado "pending" incluso con string vacío
     */
    it('crea una tarea incluso con un título vacío (sin validación interna)', async () => {
      const result = await createTask('');

      expect(result.title).toBe('');
      expect(result.status).toBe('pending');
    });
  });
});
