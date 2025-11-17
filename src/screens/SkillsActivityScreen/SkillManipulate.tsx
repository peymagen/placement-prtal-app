import React, { useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { skillTypes } from '../../globalValue';
import { IDialogProps, ISkill } from '../../types/type';

const schema = yup.object({
  type: yup.string().required('Skill type is required'),
  name: yup.string().required('Skill name is required'),
});

const SkillManipulate: React.FC<IDialogProps<ISkill>> = ({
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
  } = useForm<ISkill>({
    resolver: yupResolver(schema),
    defaultValues: { type: '', name: '' },
  });

  const values = watch();

  useEffect(() => {
    if (isOpen) {
      reset({
        id: defaultValues?.id,
        type: defaultValues?.type || '',
        name: defaultValues?.name || '',
      });
    }
  }, [isOpen, defaultValues, reset]);

  const onSubmit = (data: ISkill) => onSubmitHandler(data);

  if (!isOpen) return null;

  return (
    <Modal visible={isOpen} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.box}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {mode === 'ADD' ? 'Add Skill' : 'Edit Skill'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.close}>×</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={{ maxHeight: '85%' }}>
            {/* Skill Type */}
            <Text style={styles.label}>Skill Type</Text>
            <View style={[styles.pickerWrap, errors.type && styles.inputError]}>
              <Picker
                selectedValue={values.type}
                onValueChange={v =>
                  setValue('type', v, { shouldValidate: true })
                }
              >
                <Picker.Item label="Select type" value="" />
                {skillTypes.map((t: string) => (
                  <Picker.Item key={t} label={t} value={t} />
                ))}
              </Picker>
            </View>
            {errors.type && (
              <Text style={styles.error}>{errors.type.message}</Text>
            )}

            {/* Skill Name */}
            <Text style={styles.label}>Skill Name</Text>
            <TextInput
              value={values.name}
              onChangeText={v => setValue('name', v, { shouldValidate: true })}
              placeholder="e.g., React Native"
              style={[styles.input, errors.name && styles.inputError]}
            />
            {errors.name && (
              <Text style={styles.error}>{errors.name.message}</Text>
            )}

            {/* Submit */}
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSubmit(onSubmit)}
            >
              <Text style={styles.submitText}>Submit</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default SkillManipulate;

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
  },
  pickerWrap: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginTop: 6,
    overflow: 'hidden',
  },
  inputError: { borderColor: '#FF3B30' },
  error: { color: '#FF3B30', marginTop: 4, fontSize: 12 },
  submitBtn: {
    backgroundColor: '#FA8C39',
    padding: 14,
    borderRadius: 8,
    marginTop: 20,
  },
  submitText: { color: 'white', textAlign: 'center', fontWeight: '700' },
});
