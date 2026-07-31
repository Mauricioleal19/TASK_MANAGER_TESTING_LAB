import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { TaskForm } from '../../src/components/TaskForm';

describe('TaskForm', () => {
  it('llama a onSubmit con el título ingresado al presionar "Guardar"', async () => {
    const mockOnSubmit = jest.fn();
    await render(<TaskForm onSubmit={mockOnSubmit} />);

    await fireEvent.changeText(
      screen.getByPlaceholderText('Escribe el título de la tarea'),
      'Mi nueva tarea'
    );
    await fireEvent.press(screen.getByText('Guardar'));

    expect(mockOnSubmit).toHaveBeenCalledWith('Mi nueva tarea');
  });

  it('no llama a onSubmit si el campo está vacío', async () => {
    const mockOnSubmit = jest.fn();
    await render(<TaskForm onSubmit={mockOnSubmit} />);

    await fireEvent.press(screen.getByText('Guardar'));

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  /**
   * @description Renderiza el formulario de creación de tarea de forma aislada
   * @caso normal
   * @verifica Que el input de título y el botón "Guardar" estén presentes en pantalla
   */
  it('renderiza el campo de entrada y el botón de forma aislada', async () => {
    const mockOnSubmit = jest.fn();
    await render(<TaskForm onSubmit={mockOnSubmit} />);

    expect(screen.getByPlaceholderText('Escribe el título de la tarea')).toBeTruthy();
    expect(screen.getByText('Guardar')).toBeTruthy();
  });

  /**
   * @description Escritura de texto en el input del formulario
   * @caso normal
   * @verifica Que el valor del input refleje el texto ingresado mediante fireEvent.changeText
   */
  it('permite escribir texto en el input usando changeText', async () => {
    const mockOnSubmit = jest.fn();
    await render(<TaskForm onSubmit={mockOnSubmit} />);

    await fireEvent.changeText(
      screen.getByPlaceholderText('Escribe el título de la tarea'),
      'Nueva prueba'
    );

    expect(screen.getByPlaceholderText('Escribe el título de la tarea').props.value).toBe('Nueva prueba');
  });
});
