import React, { useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  TextInput,
  Button,
} from 'react-native';
import { useForm, Controller, SubmitHandler } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Picker } from '@react-native-picker/picker';

import { Class, ClassOptions } from '../../globalValue';
import { IDialogProps, IGap } from '../../types/type';

const currentYear = new Date().getFullYear();

const gapSchema = yup.object().shape({
  afterQualification: yup
    .string()
    .oneOf(ClassOptions)
    .required('After qualification is required'),
  startYear: yup
    .number()
    .typeError('Start year must be a number')
    .min(currentYear - 30, `Start year must be after ${currentYear - 30}`)
    .max(currentYear + 5, `Start year cannot be after ${currentYear + 5}`)
    .required('Start year is required'),
  endYear: yup
    .number()
    .typeError('End year must be a number')
    .min(currentYear - 30, `End year must be after ${currentYear - 30}`)
    .max(currentYear + 5, `End year cannot be after ${currentYear + 5}`)
    .required('End year is required')
    .test(
      'is-after-start',
      'End year must be after start year',
      function (value) {
        return (
          !this.parent.startYear || !value || value >= this.parent.startYear
        );
      },
    ),
  reason: yup.string().required('Reason is required'),
});

const GapManipulate: React.FC<IDialogProps<IGap>> = ({
  isOpen,
  onClose,
  mode = 'ADD',
  defaultValues,
  onSubmitHandler,
}) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(gapSchema),
    defaultValues: {
      afterQualification: undefined,
      startYear: currentYear - 1,
      endYear: currentYear,
      reason: '',
    },
  });

  useEffect(() => {
    if (defaultValues && isOpen) {
      reset({
        afterQualification: defaultValues.afterQualification || 'BACHELORS',
        startYear: defaultValues.startYear || currentYear - 1,
        endYear: defaultValues.endYear || currentYear,
        reason: defaultValues.reason || '',
      });
    } else if (isOpen && mode === 'ADD') {
      reset({
        afterQualification: 'BACHELORS',
        startYear: currentYear - 1,
        endYear: currentYear,
        reason: '',
      });
    }
  }, [defaultValues, isOpen, reset, mode]);

  const onSubmit: SubmitHandler<Partial<IGap>> = data => {
    const formattedData: Partial<IGap> = {
      afterQualification: data.afterQualification,
      startYear: data.startYear ? data.startYear : undefined,
      endYear: data.endYear ? data.endYear : undefined,
      reason: data.reason,
    };
    if (mode === 'EDIT' && defaultValues?.id) {
      formattedData.id = defaultValues.id;
    }

    onSubmitHandler(formattedData);

    if (mode === 'ADD') {
      reset();
    }
  };

  const handleClose = () => {
    onClose();
  };

  if (!isOpen || mode === 'DELETE') return null;

  return (
    <Modal
      visible={isOpen}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {mode === 'ADD' ? 'Add Gap' : 'Edit Gap'}
            </Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.formContainer}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.formGrid}>
              {/* After Qualification Select */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>After Qualification *</Text>
                <Controller
                  control={control}
                  name="afterQualification"
                  render={({ field: { onChange, value } }) => (
                    <View
                      style={[
                        styles.pickerContainer,
                        errors.afterQualification && styles.inputError,
                      ]}
                    >
                      <Picker
                        selectedValue={value}
                        onValueChange={onChange}
                        style={styles.picker}
                      >
                        {Object.entries(Class).map(([key, label]) => (
                          <Picker.Item key={key} label={label} value={key} />
                        ))}
                      </Picker>
                    </View>
                  )}
                />
                {errors.afterQualification && (
                  <Text style={styles.errorText}>
                    {errors.afterQualification.message}
                  </Text>
                )}
              </View>

              {/* Start Year Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Start Year *</Text>
                <Controller
                  control={control}
                  name="startYear"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={[
                        styles.textInput,
                        errors.startYear && styles.inputError,
                      ]}
                      value={value?.toString() || ''}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      placeholder="Enter start year"
                      placeholderTextColor="#999"
                      keyboardType="numeric"
                    />
                  )}
                />
                {errors.startYear && (
                  <Text style={styles.errorText}>
                    {errors.startYear.message}
                  </Text>
                )}
              </View>

              {/* End Year Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>End Year *</Text>
                <Controller
                  control={control}
                  name="endYear"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={[
                        styles.textInput,
                        errors.endYear && styles.inputError,
                      ]}
                      value={value?.toString() || ''}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      placeholder="Enter end year"
                      placeholderTextColor="#999"
                      keyboardType="numeric"
                    />
                  )}
                />
                {errors.endYear && (
                  <Text style={styles.errorText}>{errors.endYear.message}</Text>
                )}
              </View>

              {/* Reason Textarea */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Reason *</Text>
                <Controller
                  control={control}
                  name="reason"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={[
                        styles.textarea,
                        errors.reason && styles.inputError,
                      ]}
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      placeholder="Enter reason for the gap"
                      placeholderTextColor="#999"
                      multiline={true}
                      numberOfLines={4}
                      textAlignVertical="top"
                    />
                  )}
                />
                {errors.reason && (
                  <Text style={styles.errorText}>{errors.reason.message}</Text>
                )}
              </View>
            </View>

            <View style={styles.buttonContainer}>
              <Button
                title={mode === 'ADD' ? 'Add Gap' : 'Update Gap'}
                onPress={handleSubmit(onSubmit)}
                color="#FA8C39"
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    width: '100%',
    maxWidth: 600,
    maxHeight: '80%',
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: 24,
    color: '#999999',
  },
  formContainer: {
    flexGrow: 1,
  },
  formGrid: {
    gap: 16,
  },
  inputContainer: {
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333333',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  textarea: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
    marginTop: 4,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  buttonContainer: {
    marginTop: 16,
    marginBottom: 8,
  },
});

export default GapManipulate;
