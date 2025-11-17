import React, { useCallback, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { DataTable } from '../../components/DataTable';
import { objectToFormData } from '../../globalValue';
import { toast } from '../../utils/toast';

import SkillManipulate from './SkillManipulate';
import ExtraCurricularManipulate from './CurricularManipulate';
import DeleteDialog from './DeleteDialog';

import {
  useCreateStudentSkillMutation,
  useDeleteStudentSkillMutation,
  useGetStudentSkillByIdQuery,
  usePatchStudentSkillMutation,
} from '../../store/services/studentSkill.api';
import {
  useCreateExtraCurricularMutation,
  useDeleteExtraCurricularMutation,
  useGetExtraCurricularByIdQuery,
  usePatchExtraCurricularMutation,
} from '../../store/services/extraCurricular.api';
import { IExtraCurricular, ISkill } from '../../types/type';
import { useFocusEffect } from '@react-navigation/native';

const SkillsActivities = () => {
  const [skillPage, setSkillPage] = useState(1);
  const [curricularPage, setCurricularPage] = useState(1);
  const [skillSearch, setSkillSearch] = useState('');
  const [curricularSearch, setCurricularSearch] = useState('');

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'ADD' | 'EDIT' | 'DELETE'>('ADD');
  const [type, setType] = useState<'SKILL' | 'CURRICULAR'>('SKILL');

  const user = useSelector((state: RootState) => state.auth.user) as {
    id: string | number;
  };

  const defaultSkillData = { id: undefined, type: '', name: '' };
  const [defaultSkillValues, setDefaultSkillValues] =
    useState(defaultSkillData);

  const defaultExtraData = { id: undefined, description: '' };
  const [defaultExtraValues, setDefaultExtraValues] =
    useState(defaultExtraData);

  const limit = 10;

  // Skills
  const {
    data: skillData,
    isLoading: skillLoading,
    refetch: skillRefetch,
  } = useGetStudentSkillByIdQuery({
    id: user.id,
    limit,
    offset: (skillPage - 1) * limit,
    skillSearch,
  });

  const [createSkill] = useCreateStudentSkillMutation();
  const [patchSkill] = usePatchStudentSkillMutation();
  const [deleteSkill] = useDeleteStudentSkillMutation();

  // Extra Curricular
  const {
    data: curricularData,
    isLoading: curricularLoading,
    refetch: curricularRefetch,
  } = useGetExtraCurricularByIdQuery({
    id: user.id,
    limit,
    offset: (curricularPage - 1) * limit,
    curricularSearch,
  });

  const [createExtra] = useCreateExtraCurricularMutation();
  const [patchExtra] = usePatchExtraCurricularMutation();
  const [deleteExtra] = useDeleteExtraCurricularMutation();

  useFocusEffect(
    useCallback(() => {
      curricularRefetch();
      skillRefetch();
    }, [curricularRefetch, skillRefetch]),
  );

  const fetchSkillFromServer = useCallback(
    async ({ page = 1, search = '' } = {}) => {
      setSkillPage(page);
      setSkillSearch(search);
      return {
        data: skillData?.data || [],
        total: skillData?.total || 0,
      };
    },
    [skillData],
  );

  const fetchExtraFromServer = useCallback(
    async ({ page = 1, search = '' } = {}) => {
      setCurricularPage(page);
      setCurricularSearch(search);
      return {
        data: curricularData?.data || [],
        total: curricularData?.total || 0,
      };
    },
    [curricularData],
  );

  const handleSkillSubmit = async (payload: Partial<ISkill>) => {
    const fd = objectToFormData({ ...payload, userId: user.id });

    try {
      let res;

      if (mode === 'ADD') {
        const result = await createSkill(fd).unwrap();
        res = result && 'message' in result ? result : undefined;
      } else {
        // Fresh FormData for update
        const updatedFd = new FormData();

        Object.entries(payload).forEach(([key, value]) => {
          if (key !== 'userId' && key !== 'createdOn' && key !== 'updatedOn') {
            updatedFd.append(key, value);
          }
        });

        const result = await patchSkill({
          updatedStudentSkill: updatedFd,
          id: payload.id,
        }).unwrap();

        res = result && 'message' in result ? result : undefined;
      }

      toast.success(res?.message || 'Operation successful');
      skillRefetch();
      setDefaultSkillValues(defaultSkillData);
      setIsOpen(false);
    } catch (e) {
      console.error('Error during skill operation:', e);
      toast.error(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  const handleExtraSubmit = async (payload: Partial<IExtraCurricular>) => {
    const fd = objectToFormData({ ...payload, userId: user.id });

    try {
      let res;

      if (mode === 'ADD') {
        const result = await createExtra(fd).unwrap();
        res = result && 'message' in result ? result : undefined;
      } else {
        // Create a new FormData for safe update
        const updatedFd = new FormData();

        Object.entries(payload).forEach(([key, value]) => {
          if (key !== 'userId' && key !== 'createdOn' && key !== 'updatedOn') {
            updatedFd.append(key, value);
          }
        });

        const result = await patchExtra({
          updatedExtraCurricular: updatedFd,
          id: payload.id,
        }).unwrap();

        res = result && 'message' in result ? result : undefined;
      }

      toast.success(res?.message || 'Operation successful');
      curricularRefetch();
      setDefaultExtraValues(defaultExtraData);
      setIsOpen(false);
    } catch (e) {
      console.error('Error during extra operation:', e);
      toast.error(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  const handleDelete = async () => {
    try {
      if (type === 'SKILL') {
        await deleteSkill(defaultSkillValues.id!).unwrap();
        toast.success('Data deleted successfully');
        skillRefetch();
        setDefaultSkillValues(defaultSkillData);
      } else {
        await deleteExtra(defaultExtraValues.id!).unwrap();
        toast.success('Data deleted successfully');
        curricularRefetch();
        setDefaultExtraValues(defaultExtraData);
      }
      setIsOpen(false);
    } catch (e) {
      console.error(e);
      toast.error('Something went wrong');
    }
  };

  return (
    <ScrollView
      style={stylesRN.container}
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <Text style={stylesRN.header}>Skills / Activities</Text>

      {/* Skills */}
      <View style={stylesRN.headAction}>
        <Text style={stylesRN.sectionTitle}>Skill Records</Text>
        <TouchableOpacity
          style={stylesRN.addButton}
          onPress={() => {
            setType('SKILL');
            setMode('ADD');
            setDefaultSkillValues(defaultSkillData);
            setIsOpen(true);
          }}
        >
          <Text style={stylesRN.addButtonText}>+ Add Skill</Text>
        </TouchableOpacity>
      </View>

      <DataTable
        fetchData={fetchSkillFromServer}
        columns={[
          { label: 'ID', accessor: 'id' },
          { label: 'Name', accessor: 'name' },
          { label: 'Type', accessor: 'type' },
        ]}
        loading={skillLoading}
        actions={[
          {
            label: '👁',
            onClick: row => {
              setDefaultSkillValues(row as typeof defaultSkillData);
              setType('SKILL');
              setIsOpen(true);
            },
          },
          {
            label: '✏️',
            onClick: row => {
              setDefaultSkillValues(row as typeof defaultSkillData);
              setType('SKILL');
              setMode('EDIT');
              setIsOpen(true);
            },
          },
          {
            label: '🗑',
            onClick: row => {
              setDefaultSkillValues(row as typeof defaultSkillData);
              setType('SKILL');
              setMode('DELETE');
              setIsOpen(true);
            },
          },
        ]}
      />

      <View style={stylesRN.hr} />

      {/* Extra Curricular */}
      <View style={stylesRN.headAction}>
        <Text style={stylesRN.sectionTitle}>
          Extra Curricular Details (if any)
        </Text>
        <TouchableOpacity
          style={stylesRN.addButton}
          onPress={() => {
            setType('CURRICULAR');
            setMode('ADD');
            setDefaultExtraValues(defaultExtraData);
            setIsOpen(true);
          }}
        >
          <Text style={stylesRN.addButtonText}>+ Add Extra Curricular</Text>
        </TouchableOpacity>
      </View>

      <DataTable
        fetchData={fetchExtraFromServer}
        columns={[
          { label: 'ID', accessor: 'id' },
          { label: 'Activity', accessor: 'description' },
        ]}
        loading={curricularLoading}
        actions={[
          {
            label: '👁',
            onClick: row => {
              setDefaultExtraValues(row as typeof defaultExtraData);
              setType('CURRICULAR');
              setIsOpen(true);
            },
          },
          {
            label: '✏️',
            onClick: row => {
              setDefaultExtraValues(row as typeof defaultExtraData);
              setType('CURRICULAR');
              setMode('EDIT');
              setIsOpen(true);
            },
          },
          {
            label: '🗑',
            onClick: row => {
              setDefaultExtraValues(row as typeof defaultExtraData);
              setType('CURRICULAR');
              setMode('DELETE');
              setIsOpen(true);
            },
          },
        ]}
      />

      {/* Modals */}
      <ExtraCurricularManipulate
        isOpen={isOpen && type === 'CURRICULAR' && mode !== 'DELETE'}
        onClose={() => {
          setIsOpen(false);
          setDefaultExtraValues(defaultExtraData);
        }}
        defaultValues={defaultExtraValues}
        mode={mode}
        onSubmitHandler={handleExtraSubmit}
      />

      <SkillManipulate
        isOpen={isOpen && type === 'SKILL' && mode !== 'DELETE'}
        onClose={() => {
          setIsOpen(false);
          setDefaultSkillValues(defaultSkillData);
        }}
        defaultValues={defaultSkillValues}
        mode={mode}
        onSubmitHandler={handleSkillSubmit}
      />

      <DeleteDialog
        isOpen={isOpen && mode === 'DELETE'}
        onClose={() => {
          setIsOpen(false);
          if (type === 'SKILL') setDefaultSkillValues(defaultSkillData);
          else setDefaultExtraValues(defaultExtraData);
        }}
        onConfirm={handleDelete}
      />
    </ScrollView>
  );
};

export default SkillsActivities;

const stylesRN = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    borderBottomWidth: 3,
    borderBottomColor: '#FA8C39',
    marginBottom: 16,
    paddingBottom: 6,
  },
  hr: {
    borderBottomColor: '#FA8C39',
    borderBottomWidth: 1,
    marginVertical: 40,
    width: '100%',
  },
  headAction: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  addButton: {
    backgroundColor: '#FA8C39',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addButtonText: { color: '#fff', fontWeight: '600' },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: '#FA8C39',
    paddingVertical: 14,
    borderRadius: 8,
  },
  primaryText: { color: '#fff', textAlign: 'center', fontWeight: '600' },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#6C757D',
    paddingVertical: 14,
    borderRadius: 8,
  },
  secondaryText: { color: '#fff', textAlign: 'center', fontWeight: '600' },
  disabledBtn: { opacity: 0.5 },
});
