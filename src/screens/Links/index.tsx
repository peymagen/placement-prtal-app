import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

import { DataTable } from '../../components/DataTable';
import { toast } from '../../utils/toast';

import Manipulate from './ManipulateLinks';
import DeleteDialog from './DeleteDialog';

import {
  useCreateStudentLinkMutation,
  useDeleteStudentLinkMutation,
  useGetStudentLinkByIdQuery,
  useUpdateStudentLinkMutation,
} from '../../store/services/studentLink.api';
import { ILinks } from '../../types/type';
import { useFocusEffect } from '@react-navigation/native';

const defaultData = {
  id: undefined,
  title: '',
  url: '',
  file: undefined,
};

const Links = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<'ADD' | 'EDIT' | 'DELETE' | 'SETTING'>(
    'ADD',
  );
  const [defaultValues, setDefaultValues] = useState(defaultData);
  const [isOpen, setIsOpen] = useState(false);

  const user = useSelector((state: RootState) => state.auth.user) as {
    id: number;
  };

  const limit = 10;
  const offset = (page - 1) * limit;

  const { data, isLoading, refetch } = useGetStudentLinkByIdQuery({
    id: user.id,
    limit,
    offset,
    search,
  });

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const [createLink] = useCreateStudentLinkMutation();
  const [updateLink] = useUpdateStudentLinkMutation();
  const [deleteLink] = useDeleteStudentLinkMutation();

  const fetchFromServer = useCallback(
    async ({ page = 1, search = '' } = {}) => {
      setPage(page);
      setSearch(search);

      return {
        data: data?.data || [],
        total: data?.total || 0,
      };
    },
    [data],
  );

  const handleSubmit = async (values: Partial<ILinks>) => {
    try {
      const formData = new FormData();

      // Normal fields
      formData.append('title', values.title || '');
      formData.append('userId', String(user.id));

      if (values.url) {
        formData.append('url', values.url);
      }

      // File must be appended manually — DO NOT use objectToFormData
      if (values.file) {
        formData.append('file', {
          uri: values.file.uri,
          name: values.file.name,
          type: values.file.type || 'application/octet-stream',
        });
      }

      let res;

      if (mode === 'ADD') {
        res = await createLink(formData).unwrap();
      } else {
        res = await updateLink({
          id: values.id,
          updatedLinks: formData,
        }).unwrap();
      }

      toast.success(res.message);
      refetch();
      setDefaultValues(defaultData);
      setIsOpen(false);
    } catch (e) {
      console.error(e);
      toast.error('Something went wrong');
    }
  };

  const handleDelete = async () => {
    if (!defaultValues?.id) return;

    try {
      const res = await deleteLink(defaultValues.id).unwrap();
      toast.success(res.message);
      refetch();
      setDefaultValues(defaultData);
      setIsOpen(false);
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Important Links</Text>

      <View style={styles.headAction}>
        <Text style={styles.sectionTitle}>Links</Text>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setMode('ADD');
            setDefaultValues(defaultData);
            setIsOpen(true);
          }}
        >
          <Text style={styles.addText}>+ Add Link</Text>
        </TouchableOpacity>
      </View>

      <DataTable
        fetchData={fetchFromServer}
        columns={[{ label: 'Title', accessor: 'title' }]}
        loading={isLoading}
        actions={[
          {
            label: '✏️',
            onClick: row => {
              setMode('EDIT');
              setDefaultValues(row as typeof defaultData);
              setIsOpen(true);
            },
          },
          {
            label: '🗑️',
            onClick: row => {
              setMode('DELETE');
              setDefaultValues(row as typeof defaultData);
              setIsOpen(true);
            },
          },
        ]}
      />

      {/* Modal */}
      <Manipulate
        isOpen={isOpen && (mode === 'ADD' || mode === 'EDIT')}
        mode={mode}
        onClose={() => {
          setIsOpen(false);
          setDefaultValues(defaultData);
        }}
        defaultValues={defaultValues}
        onSubmitHandler={handleSubmit}
      />

      {/* Delete Dialog */}
      <DeleteDialog
        isOpen={isOpen && mode === 'DELETE'}
        onClose={() => setIsOpen(false)}
        onConfirm={handleDelete}
      />
    </ScrollView>
  );
};

export default Links;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    borderBottomWidth: 3,
    borderBottomColor: '#FA8C39',
    marginBottom: 16,
  },
  headAction: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '600' },
  addButton: {
    backgroundColor: '#FA8C39',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addText: { color: 'white', fontWeight: '600' },

  buttonGroup: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 12,
  },
  primaryBtn: {
    backgroundColor: '#FA8C39',
    padding: 14,
    borderRadius: 8,
    flex: 1,
  },
  primaryText: { color: 'white', textAlign: 'center', fontWeight: '600' },
  secondaryBtn: {
    backgroundColor: '#666',
    padding: 14,
    flex: 1,
    borderRadius: 8,
  },
  secondaryText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '600',
  },
  disabled: { opacity: 0.5 },
});
