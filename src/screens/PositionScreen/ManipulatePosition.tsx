import React, { useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { SubmitHandler, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { IDialogProps, IPositions } from '../../types/type';

const schema = yup.object().shape({
  name: yup.string().required(),
  position: yup.string().required(),
  startDate: yup.string().required(),
  endDate: yup.string().required(),
  skill: yup.string().required(),
  description: yup.string().required(),
});

const fieldLabels: Record<string, string> = {
  name: 'Name',
  position: 'Position',
  startDate: 'Start Date',
  endDate: 'End Date',
  skill: 'Skill',
  description: 'Description',
};

const Manipulate: React.FC<IDialogProps<IPositions>> = ({
  isOpen,
  onClose,
  mode,
  defaultValues,
  onSubmitHandler,
}) => {
  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const values = watch();

  useEffect(() => {
    if (isOpen) reset(defaultValues);
  }, [defaultValues, isOpen, reset]);

  const handleChange = (
    field: keyof Omit<
      IPositions,
      'userId' | 'id' | 'status' | 'created_at' | 'updated_at'
    >,
    value: any,
  ) => setValue(field, value, { shouldValidate: true });

  const submit: SubmitHandler<IPositions> = data => onSubmitHandler(data);

  if (!isOpen) return null;

  return (
    <Modal visible={isOpen} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.box}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {mode === 'EDIT' ? 'Edit Responsibility' : 'Add Responsibility'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.close}>×</Text>
            </TouchableOpacity>
          </View>

          <ScrollView>
            {(
              ['name', 'position', 'startDate', 'endDate', 'skill'] as const
            ).map(f => (
              <View key={f}>
                <Text style={styles.label}>{fieldLabels[f]}</Text>
                <TextInput
                  value={values[f]}
                  onChangeText={v => handleChange(f, v)}
                  style={styles.input}
                />
                {errors[f] && (
                  <Text style={styles.error}>This field is required</Text>
                )}
              </View>
            ))}

            {/* Description */}
            <Text style={styles.label}>Description</Text>
            <TextInput
              value={values.description}
              onChangeText={v => handleChange('description', v)}
              style={[styles.input, { height: 80 }]}
              multiline
            />
            {errors.description && (
              <Text style={styles.error}>Description is required</Text>
            )}

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSubmit(submit)}
            >
              <Text style={styles.submitText}>Submit</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default Manipulate;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#0006',
    justifyContent: 'center',
    padding: 20,
  },
  box: { backgroundColor: 'white', padding: 20, borderRadius: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  title: { fontSize: 20, fontWeight: '700' },
  close: { fontSize: 26 },

  label: { marginTop: 12, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 8,
    marginTop: 4,
  },
  error: { color: 'red', fontSize: 12 },

  submitBtn: {
    backgroundColor: '#FA8C39',
    padding: 14,
    borderRadius: 8,
    marginTop: 22,
  },
  submitText: {
    color: 'white',
    fontWeight: '700',
    textAlign: 'center',
  },
});
