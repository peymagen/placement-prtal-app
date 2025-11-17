import React, { useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SubmitHandler, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { IDialogProps, IExtraCurricular } from '../../types/type';

const schema = yup.object({
  description: yup.string().required('Activity name is required'),
});

const ExtraCurricularManipulate: React.FC<IDialogProps<IExtraCurricular>> = ({
  isOpen,
  onClose,
  mode = 'ADD',
  defaultValues,
  onSubmitHandler,
}) => {
  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<IExtraCurricular>({
    resolver: yupResolver(schema),
    defaultValues: { description: '' },
  });

  const values = watch();

  useEffect(() => {
    if (isOpen) {
      reset({
        id: defaultValues?.id, // inject id here
        description: defaultValues?.description || '',
      });
    }
  }, [isOpen, defaultValues, reset]);

  const onSubmit: SubmitHandler<Partial<IExtraCurricular>> = data =>
    onSubmitHandler(data);

  if (!isOpen) return null;

  return (
    <Modal visible={isOpen} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.box}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {mode === 'ADD'
                ? 'Add Extra Curricular'
                : 'Edit Extra Curricular'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.close}>×</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Activity</Text>
          <TextInput
            value={values.description}
            onChangeText={v =>
              setValue('description', v, { shouldValidate: true })
            }
            placeholder="Describe your activity"
            multiline
            style={[
              styles.input,
              { height: 100 },
              errors.description && styles.inputError,
            ]}
          />
          {errors.description && (
            <Text style={styles.error}>
              {errors.description.message as string}
            </Text>
          )}

          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSubmit(onSubmit)}
          >
            <Text style={styles.submitText}>Submit</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default ExtraCurricularManipulate;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  box: { backgroundColor: '#fff', borderRadius: 12, padding: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: { fontSize: 20, fontWeight: '700' },
  close: { fontSize: 26, color: '#999' },
  label: { marginTop: 12, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginTop: 6,
    textAlignVertical: 'top',
  },
  inputError: { borderColor: '#FF3B30' },
  error: { color: '#FF3B30', marginTop: 4, fontSize: 12 },
  submitBtn: {
    backgroundColor: '#FA8C39',
    padding: 14,
    borderRadius: 8,
    marginTop: 16,
  },
  submitText: { color: '#fff', textAlign: 'center', fontWeight: '700' },
});
