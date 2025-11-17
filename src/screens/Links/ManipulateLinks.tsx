import React, { useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { pick, types } from '@react-native-documents/picker';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

import { IDialogProps, ILinks } from '../../types/type';

interface IFile {
  name: string;
  uri: string;
  type?: string;
}

/* Form fields */
type FormValues = {
  title: string;
  url?: string | null;
  file?: IFile | null;
};

/* Dropdown Titles */
const linkTitles = [
  'LinkedIn',
  'GitHub',
  'Portfolio',
  'Twitter',
  'Facebook',
  'Instagram',
  'Resume',
  'Other',
];

/* -------------------------------------------------------------
   Validation Schema (unchanged)
---------------------------------------------------------------*/
const schema = yup.object({
  title: yup.string().oneOf(linkTitles).required(),
  url: yup
    .string()
    .nullable()
    .optional()
    .url('Invalid URL')
    .test('url-or-file', 'Either URL or file required', function (value) {
      return value || this.parent.file;
    }),
  file: yup
    .mixed<IFile>()
    .nullable()
    .optional()
    .test('file-or-url', 'Either URL or file required', function (value) {
      return value || this.parent.url;
    }),
}) as yup.ObjectSchema<FormValues>;

/* -------------------------------------------------------------
   MAIN COMPONENT
---------------------------------------------------------------*/
const Manipulate: React.FC<IDialogProps<ILinks>> = ({
  isOpen,
  onClose,
  mode,
  defaultValues,
  onSubmitHandler,
}) => {
  const {
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
  });

  const values = watch();

  /* -------------------------------------------------------------
     Apply Default Values on Open
  ---------------------------------------------------------------*/
  useEffect(() => {
    if (isOpen) {
      reset({
        title: defaultValues?.title || '',
        url: defaultValues?.url || null,
        file: null, // No file preloaded
      });
    }
  }, [defaultValues, isOpen, reset]);

  /* -------------------------------------------------------------
     Pick Document (same file handling as your new approach)
  ---------------------------------------------------------------*/
  const pickDocument = async () => {
    try {
      const [res] = await pick({ type: [types.allFiles] });

      setValue('file', {
        name: res.name || 'file',
        uri: res.uri,
        type: res.type ?? undefined,
      });
    } catch (err: any) {
      if (err?.code !== 'ERR_PICKER_CANCEL') {
        console.log('Document picker error:', err);
      }
    }
  };

  const onSubmit = (data: FormValues) => {
    const formatted: Partial<FormValues> = {
      title: data.title,
      url: data.url || null,
    };

    if (data.file) {
      formatted.file = {
        uri: data.file.uri,
        name: data.file.name,
        type: data.file.type || 'application/octet-stream',
      };
    }

    onSubmitHandler(formatted); // parent receives correct RNFile object
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Modal visible={isOpen} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.box}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>
              {mode === 'EDIT' ? 'Edit Link' : 'Add Link'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.close}>×</Text>
            </TouchableOpacity>
          </View>

          {/* Body */}
          <ScrollView>
            {/* Title */}
            <Text style={styles.label}>Title</Text>

            <View style={styles.pickerBox}>
              {linkTitles.map(t => (
                <TouchableOpacity key={t} onPress={() => setValue('title', t)}>
                  <Text
                    style={[
                      styles.option,
                      values.title === t && styles.selectedOption,
                    ]}
                  >
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {errors.title && (
              <Text style={styles.error}>{errors.title.message}</Text>
            )}

            {/* URL */}
            <Text style={styles.label}>URL</Text>
            <TextInput
              value={values.url ?? ''}
              onChangeText={v => setValue('url', v)}
              placeholder="https://example.com"
              style={styles.input}
            />
            {errors.url && (
              <Text style={styles.error}>{errors.url.message}</Text>
            )}

            {/* File Upload */}
            <TouchableOpacity style={styles.uploadBtn} onPress={pickDocument}>
              <Text style={styles.uploadText}>
                {values.file ? values.file.name : 'Upload File'}
              </Text>
            </TouchableOpacity>

            {values.file && (
              <Text style={styles.fileInfo}>
                File selected: {values.file.name}
              </Text>
            )}

            {errors.file && (
              <Text style={styles.error}>{errors.file.message}</Text>
            )}

            {/* Submit Button */}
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

export default Manipulate;

/* -------------------------------------------------------------
   STYLES
---------------------------------------------------------------*/
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#0006',
    justifyContent: 'center',
    padding: 20,
  },
  box: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  title: { fontSize: 20, fontWeight: '700' },
  close: { fontSize: 26, fontWeight: '700' },

  label: { marginTop: 14, fontWeight: '600', fontSize: 15 },

  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 8,
    marginTop: 6,
  },

  pickerBox: { marginVertical: 10 },

  option: {
    padding: 10,
    backgroundColor: '#eee',
    borderRadius: 6,
    marginVertical: 4,
    fontSize: 15,
  },

  selectedOption: {
    backgroundColor: '#FA8C39',
    color: 'white',
  },

  uploadBtn: {
    marginTop: 18,
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  uploadText: { textAlign: 'center', fontSize: 14, color: '#444' },

  fileInfo: {
    marginTop: 6,
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },

  error: { color: 'red', fontSize: 12, marginTop: 4 },

  submitBtn: {
    marginTop: 24,
    backgroundColor: '#FA8C39',
    padding: 12,
    borderRadius: 8,
  },
  submitText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
});
