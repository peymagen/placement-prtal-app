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
  Alert,
} from 'react-native';

import { InferType } from 'yup';
import { SubmitHandler, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Picker } from '@react-native-picker/picker';
import { pick, types } from '@react-native-documents/picker';

import { Class, ClassOptions } from '../../globalValue';
import { IAcademic, IDialogProps } from '../../types/type';

const currentYear = new Date().getFullYear();

const academicSchema = yup.object().shape({
  class: yup.string().oneOf(ClassOptions).required('Class is required'),
  specialization: yup.string().required('Specialization name is required'),
  institute: yup.string().required('Institute name is required'),
  board: yup.string().required('Board is required'),
  yoj: yup
    .number()
    .typeError('Joining year must be a number')
    .min(currentYear - 30, `Year must be after ${currentYear - 30}`)
    .max(currentYear + 5, `Year cannot be after ${currentYear + 5}`)
    .required('Joining year is required'),
  yop: yup
    .number()
    .typeError('Passing year must be a number')
    .min(currentYear - 30, `Year must be after ${currentYear - 30}`)
    .max(currentYear + 5, `Year cannot be after ${currentYear + 5}`)
    .required('Passing year is required')
    .test(
      'is-after-yoj',
      'Passing year must be after joining year',
      function (value) {
        return !this.parent.yoj || !value || value >= this.parent.yoj;
      },
    ),
  percentage: yup
    .number()
    .typeError('Percentage must be a number')
    .min(0, 'Percentage cannot be less than 0')
    .max(100, 'Percentage cannot be more than 100')
    .required('Percentage is required'),
  certificate: yup
    .mixed()
    .nullable()
    .test('file-type', 'Invalid file type', (value: any) => {
      if (!value) return true;

      const validTypes = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/jpg',
      ];

      return validTypes.includes(value.type);
    })
    .test('file-size', 'File too large (max 5MB)', (value: any) => {
      if (!value) return true;
      return value.size <= 5 * 1024 * 1024;
    }),
});

type AcademicFormData = InferType<typeof academicSchema>;

const AcademicManipulate: React.FC<IDialogProps<IAcademic>> = ({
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
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(academicSchema),
    defaultValues: {
      class: undefined,
      specialization: '',
      institute: '',
      board: '',
      yoj: 0,
      yop: 0,
      percentage: 0,
      certificate: undefined,
    },
  });

  const formValues = watch();

  useEffect(() => {
    if (isOpen) {
      if (defaultValues && mode === 'EDIT') {
        reset({
          class: defaultValues.class || undefined,
          specialization: defaultValues.specialization || '',
          institute: defaultValues.institute || '',
          board: defaultValues.board || '',
          yoj: defaultValues.yoj || 0,
          yop: defaultValues.yop || 0,
          percentage: defaultValues.percentage || 0,
          certificate: defaultValues.certificate || undefined,
        });
      } else if (mode === 'ADD') {
        reset({
          class: undefined,
          specialization: '',
          institute: '',
          board: '',
          yoj: 0,
          yop: 0,
          percentage: 0,
          certificate: undefined,
        });
      }
    }
  }, [isOpen, defaultValues, mode, reset]);

  const handleInputChange = (
    field: keyof Omit<
      IAcademic,
      'userId' | 'id' | 'status' | 'created_at' | 'updated_at'
    >,
    value: any,
  ) => {
    setValue(field, value, { shouldValidate: true });
  };

  /** 📁 Handle Certificate Upload */
  const handleCertificateUpload = async () => {
    try {
      const res = await pick({
        allowMultiSelection: false,
        type: [types.pdf, types.images],
      });

      if (res && res.length > 0) {
        const file = res[0];
        setValue(
          'certificate',
          {
            uri: file.uri,
            name: file.name,
            type: file.type,
            size: file.size,
          } as any,
          { shouldValidate: true },
        );

        Alert.alert('Success', `Uploaded: ${file.name}`);
      }
    } catch (err: any) {
      if (err?.message?.includes('cancelled')) return;
      Alert.alert('Error', 'File selection failed.');
    }
  };

  const onSubmit: SubmitHandler<AcademicFormData> = data => {
    const formattedData: Partial<IAcademic> = {
      class: data.class as IAcademic['class'],
      specialization: data.specialization,
      institute: data.institute,
      board: data.board,
      yoj: Number(data.yoj),
      yop: Number(data.yop),
      percentage: Number(data.percentage),
      certificate: data.certificate as any, // file stays same
    };

    if (mode === 'EDIT' && defaultValues?.id) {
      formattedData.id = defaultValues.id;
    }
    onSubmitHandler(formattedData);

    if (mode === 'ADD') reset();
  };

  const handleClose = () => onClose();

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
              {mode === 'ADD' ? 'Add Academic Record' : 'Edit Academic Record'}
            </Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.formGrid}>
              {/* Class Select */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Class *</Text>
                <View
                  style={[
                    styles.pickerContainer,
                    errors.class && styles.inputError,
                  ]}
                >
                  <Picker
                    selectedValue={formValues.class}
                    onValueChange={value => handleInputChange('class', value)}
                    style={styles.picker}
                  >
                    <Picker.Item label="Select Class" value="" />
                    {Object.entries(Class).map(([key, value]) => (
                      <Picker.Item key={key} label={value} value={key} />
                    ))}
                  </Picker>
                </View>
                {errors.class && (
                  <Text style={styles.errorText}>{errors.class.message}</Text>
                )}
              </View>

              {/* Specialization Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Specialization *</Text>
                <TextInput
                  style={[
                    styles.textInput,
                    errors.specialization && styles.inputError,
                  ]}
                  value={formValues.specialization}
                  onChangeText={value =>
                    handleInputChange('specialization', value)
                  }
                  placeholder="Enter specialization"
                  placeholderTextColor="#999"
                />
                {errors.specialization && (
                  <Text style={styles.errorText}>
                    {errors.specialization.message}
                  </Text>
                )}
              </View>

              {/* Institute Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Institute *</Text>
                <TextInput
                  style={[
                    styles.textInput,
                    errors.institute && styles.inputError,
                  ]}
                  value={formValues.institute}
                  onChangeText={value => handleInputChange('institute', value)}
                  placeholder="Enter institute name"
                  placeholderTextColor="#999"
                />
                {errors.institute && (
                  <Text style={styles.errorText}>
                    {errors.institute.message}
                  </Text>
                )}
              </View>

              {/* Board Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Board *</Text>
                <TextInput
                  style={[styles.textInput, errors.board && styles.inputError]}
                  value={formValues.board}
                  onChangeText={value => handleInputChange('board', value)}
                  placeholder="Enter board name"
                  placeholderTextColor="#999"
                />
                {errors.board && (
                  <Text style={styles.errorText}>{errors.board.message}</Text>
                )}
              </View>

              {/* Year of Joining */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Year of Joining *</Text>
                <TextInput
                  style={[styles.textInput, errors.yoj && styles.inputError]}
                  value={formValues.yoj?.toString() || ''}
                  onChangeText={value => {
                    const numericValue = value.replace(/[^0-9]/g, '');
                    handleInputChange('yoj', numericValue);
                  }}
                  placeholder="Enter year of joining"
                  keyboardType="numeric"
                  maxLength={4}
                />
                {errors.yoj && (
                  <Text style={styles.errorText}>{errors.yoj.message}</Text>
                )}
              </View>

              {/* Year of Passing */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Year of Passing *</Text>
                <TextInput
                  style={[styles.textInput, errors.yop && styles.inputError]}
                  value={formValues.yop?.toString() || ''}
                  onChangeText={value => {
                    const numericValue = value.replace(/[^0-9]/g, '');
                    handleInputChange('yop', numericValue);
                  }}
                  placeholder="Enter year of passing"
                  keyboardType="numeric"
                  maxLength={4}
                />
                {errors.yop && (
                  <Text style={styles.errorText}>{errors.yop.message}</Text>
                )}
              </View>

              {/* Percentage */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Percentage *</Text>
                <TextInput
                  style={[
                    styles.textInput,
                    errors.percentage && styles.inputError,
                  ]}
                  value={formValues.percentage?.toString() || ''}
                  onChangeText={value => handleInputChange('percentage', value)}
                  placeholder="Enter percentage"
                  keyboardType="numeric"
                />
                {errors.percentage && (
                  <Text style={styles.errorText}>
                    {errors.percentage.message}
                  </Text>
                )}
              </View>

              {/* Certificate Upload */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Certificate (Optional)</Text>
                <TouchableOpacity
                  style={styles.uploadButton}
                  onPress={handleCertificateUpload}
                >
                  <Text style={styles.uploadButtonText}>Choose File</Text>
                </TouchableOpacity>

                {formValues.certificate ? (
                  <Text style={styles.fileName}>
                    Selected:{' '}
                    {typeof formValues.certificate === 'string'
                      ? formValues.certificate
                      : formValues.certificate &&
                        'name' in formValues.certificate
                      ? (formValues.certificate as { name: string }).name
                      : ''}
                  </Text>
                ) : (
                  <Text style={styles.placeholderText}>No file selected</Text>
                )}

                {errors.certificate && (
                  <Text style={styles.errorText}>
                    {errors.certificate.message}
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.buttonContainer}>
              <Button
                title={mode === 'ADD' ? 'Add Record' : 'Update Record'}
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
    shadowOffset: { width: 0, height: 2 },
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
  closeButton: { padding: 4 },
  closeButtonText: { fontSize: 24, color: '#999999' },
  scrollContent: { flexGrow: 1 },
  formGrid: { gap: 16 },
  inputContainer: { marginBottom: 8 },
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
  inputError: { borderColor: '#FF3B30' },
  errorText: { color: '#FF3B30', fontSize: 14, marginTop: 4 },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  picker: { height: 50 },
  uploadButton: {
    backgroundColor: '#FA8C39',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 6,
  },
  uploadButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  fileName: { fontSize: 14, color: '#333', marginTop: 4 },
  placeholderText: { fontSize: 14, color: '#999', marginTop: 4 },
  buttonContainer: { marginTop: 24, marginBottom: 8 },
});

export default AcademicManipulate;
