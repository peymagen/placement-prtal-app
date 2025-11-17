import React, { useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Picker } from '@react-native-picker/picker';
import { activityTypes } from '../../globalValue';
import { ICoCurricular, IDialogProps } from '../../types/type';

const schema = yup.object().shape({
  type: yup.string().required(),
  title: yup.string().required(),
  role: yup.string().required(),
  startDate: yup.string().required(),
  endDate: yup.string().required(),
  skill: yup.string().required(),
  description: yup.string().required(),
});
const fieldLabels: Record<string, string> = {
  title: 'Title',
  role: 'Role',
  startDate: 'Start Date',
  endDate: 'End Date',
  skill: 'Skill',
  description: 'Description',
  type: 'Activity Type',
};

const ManipulateCocurricular: React.FC<IDialogProps<ICoCurricular>> = ({
  isOpen,
  onClose,
  mode,
  defaultValues,
  onSubmitHandler,
}) => {
  const {
    setValue,
    handleSubmit,
    reset,
    watch,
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
      ICoCurricular,
      'userId' | 'id' | 'status' | 'created_at' | 'updated_at'
    >,
    value: any,
  ) => {
    setValue(field, value, { shouldValidate: true });
  };

  if (!isOpen) return null;

  return (
    <Modal visible={isOpen} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.box}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {mode === 'EDIT' ? 'Edit Activity' : 'Add Activity'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.close}>×</Text>
            </TouchableOpacity>
          </View>

          <ScrollView>
            {/* Activity type */}
            <Text style={styles.label}>Activity Type</Text>
            <View style={styles.picker}>
              <Picker
                selectedValue={values.type}
                onValueChange={v => handleChange('type', v)}
              >
                <Picker.Item label="Select" value="" />
                {activityTypes.map(it => (
                  <Picker.Item key={it} label={it} value={it} />
                ))}
              </Picker>
            </View>
            {errors.type && <Text style={styles.error}>Required</Text>}

            {/* Text fields */}
            {(['title', 'role', 'startDate', 'endDate', 'skill'] as const).map(
              f => (
                <View key={f}>
                  <Text style={styles.label}>{fieldLabels[f]}</Text>
                  <TextInput
                    value={values[f]}
                    onChangeText={v => handleChange(f, v)}
                    style={styles.input}
                  />
                  {errors[f] && <Text style={styles.error}>Required</Text>}
                </View>
              ),
            )}

            {/* Description */}
            <Text style={styles.label}>Description</Text>
            <TextInput
              value={values.description}
              onChangeText={v => handleChange('description', v)}
              style={[styles.input, { height: 80 }]}
              multiline
            />
            {errors.description && <Text style={styles.error}>Required</Text>}

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSubmit(onSubmitHandler)}
            >
              <Text style={styles.submitText}>Submit</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default ManipulateCocurricular;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  box: {
    backgroundColor: 'white',
    width: '100%',
    borderRadius: 12,
    padding: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: { fontSize: 20, fontWeight: '700' },
  close: { fontSize: 26 },
  label: { marginTop: 12, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginTop: 4,
  },
  picker: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
  },
  error: { color: 'red', fontSize: 12 },
  submitBtn: {
    backgroundColor: '#FA8C39',
    padding: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  submitText: {
    color: 'white',
    fontWeight: '600',
    textAlign: 'center',
  },
});
