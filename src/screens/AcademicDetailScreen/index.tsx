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
import {
  useCreateAcademicDetailMutation,
  useDeleteAcademicDetailMutation,
  useGetAcademicDetailByIdQuery,
  usePatchAcademicDetailMutation,
} from '../../store/services/academicdetail.api';
import {
  useCreateStudyGapMutation,
  useDeleteStudyGapMutation,
  useGetStudyGapByIdQuery,
  usePatchStudyGapMutation,
} from '../../store/services/studyGaps.api';
import { objectToFormData } from '../../globalValue';
import AcademicManipulate from './AcademicManipulate';
import GapManipulate from './GapManipulate';
import DeleteDialog from './DeleteDialog';
import { toast } from '../../utils/toast';
import { IAcademic, IGap, IResponse, IUser } from '../../types/type';
import { DataTable } from '../../components/DataTable';
import { useFocusEffect } from '@react-navigation/native';

const AcademicDetails: React.FC = () => {
  const [academicPage, setAcademicPage] = useState(1);
  const [gapPage, setGapPage] = useState(1);
  const [academicSearch, setAcademicSearch] = useState('');
  const [gapSearch, setGapSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'ADD' | 'EDIT' | 'DELETE'>('ADD');
  const [type, setType] = useState<'ACADEMIC' | 'GAPS'>('ACADEMIC');

  const [createAcademicDetail] = useCreateAcademicDetailMutation();
  const [updateAcademicDetail] = usePatchAcademicDetailMutation();
  const [deleteAcademicDetail] = useDeleteAcademicDetailMutation();

  const [createGapDetail] = useCreateStudyGapMutation();
  const [updateGapDetail] = usePatchStudyGapMutation();
  const [deleteGapDetail] = useDeleteStudyGapMutation();

  const user = useSelector((state: RootState) => state.auth.user) as IUser;

  const defaultAcademicData = {
    id: undefined as number | undefined,
    class: undefined,
    specialization: '',
    institute: '',
    board: '',
    yoj: 0,
    yop: 0,
    percentage: 0,
    certificate: undefined,
  };

  const [defaultAcademicValues, setDefaultAcademicValues] =
    useState(defaultAcademicData);

  const defaultGapsData = {
    id: undefined as number | undefined,
    afterQualification: undefined,
    startYear: 0,
    endYear: 0,
    reason: '',
  };

  const [defaultGapsValues, setDefaultGapsValues] = useState(defaultGapsData);

  const limit = 10;

  const {
    data: academicData,
    isLoading: academicLoading,
    refetch: academicRefetch,
  } = useGetAcademicDetailByIdQuery({
    id: user.id,
    limit,
    offset: (academicPage - 1) * limit,
    academicSearch,
  });
  const {
    data: gapData,
    isLoading: gapLoading,
    refetch: gapRefetch,
  } = useGetStudyGapByIdQuery({
    id: user.id,
    limit,
    offset: (gapPage - 1) * limit,
    gapSearch,
  });

  const fetchAcademicFromServer = useCallback(
    async (params?: { page: number; search?: string }) => {
      const page = params?.page || 1;
      const search = params?.search || '';

      setAcademicPage(page);
      setAcademicSearch(search);
      return {
        data: academicData?.data || [],
        total: academicData?.total || 0,
      };
    },
    [academicData],
  );
  const fetchGapFromServer = useCallback(
    async (params?: { page: number; search?: string }) => {
      const page = params?.page || 1;
      const search = params?.search || '';

      setGapPage(page);
      setGapSearch(search);

      return {
        data: gapData?.data || [],
        total: gapData?.total || 0,
      };
    },
    [gapData],
  );

  const handleAcademicSubmit = async (data: Partial<IAcademic>) => {
    const fd = objectToFormData({ ...data, userId: user.id });

    try {
      let res: IResponse | undefined;

      if (mode === 'ADD') {
        const result = await createAcademicDetail(fd).unwrap();
        res = result && 'message' in result ? (result as IResponse) : undefined;
      } else {
        // Create a new FormData instead of using delete
        const updatedFd = new FormData();

        // Add all fields from original data except the ones you want to exclude
        Object.entries(data).forEach(([key, value]) => {
          if (key !== 'userId' && key !== 'createdOn' && key !== 'updatedOn') {
            updatedFd.append(key, value);
          }
        });

        const result = await updateAcademicDetail({
          updatedAcademicDetail: updatedFd,
          id: data.id,
        }).unwrap();
        res = result && 'message' in result ? (result as IResponse) : undefined;
      }

      toast.success(res?.message || 'Operation successful');
      academicRefetch();
      setDefaultAcademicValues(defaultAcademicData);
      setIsOpen(false);
    } catch (error: unknown) {
      console.error('Error during company operation:', error);
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong',
      );
    }
  };

  const handleGapSubmit = async (data: Partial<IGap>) => {
    const fd = objectToFormData({ ...data, userId: user.id });

    try {
      let res: IResponse | undefined;

      if (mode === 'ADD') {
        const result = await createGapDetail(fd).unwrap();
        res = result && 'message' in result ? (result as IResponse) : undefined;
      } else {
        // Create a new FormData instead of using delete
        const updatedFd = new FormData();

        // Add all fields from original FormData except the ones you want to exclude
        Object.entries(data).forEach(([key, value]) => {
          if (key !== 'userId' && key !== 'createdOn' && key !== 'updatedOn') {
            updatedFd.append(key, value);
          }
        });

        const result = await updateGapDetail({
          updatedStudyGap: updatedFd,
          id: data.id,
        }).unwrap();
        res = result && 'message' in result ? (result as IResponse) : undefined;
      }

      toast.success(res?.message || 'Operation successful');
      gapRefetch();
      setDefaultGapsValues(defaultGapsData);
      setIsOpen(false);
    } catch (error: unknown) {
      console.error('Error during company operation:', error);
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong',
      );
    }
  };

  const handleDelete = async () => {
    const deleteFunction =
      type === 'ACADEMIC' ? deleteAcademicDetail : deleteGapDetail;
    deleteFunction(
      type === 'ACADEMIC' ? defaultAcademicValues.id : defaultGapsValues.id,
    )
      .unwrap()
      .then(res => {
        toast.success(res.message || 'Data deleted successfully');
        setIsOpen(false);
        if (type === 'ACADEMIC') {
          academicRefetch();
          setDefaultAcademicValues(defaultAcademicData);
        } else {
          gapRefetch();
          setDefaultGapsValues(defaultGapsData);
        }
      })
      .catch((error: unknown) => {
        console.error('Error deleting Data:', error);
        toast.error(
          error instanceof Error ? error.message : 'Something went wrong',
        );
      });
  };

  useFocusEffect(
    useCallback(() => {
      academicRefetch();
      gapRefetch();
    }, [academicRefetch, gapRefetch]),
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header2}>Academic Details</Text>

      {/* Academic Records Section */}
      <View style={styles.headAction}>
        <Text style={styles.sectionTitle}>Academic Records</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setType('ACADEMIC');
            setMode('ADD');
            setDefaultAcademicValues(defaultAcademicData);
            setIsOpen(true);
          }}
        >
          <Text style={styles.addButtonText}>+ Add Academic Record</Text>
        </TouchableOpacity>
      </View>

      <DataTable
        fetchData={fetchAcademicFromServer}
        columns={[
          { label: 'ID', accessor: 'id' },
          { label: 'Class', accessor: 'class' },
          { label: 'Institute', accessor: 'institute' },
          { label: 'Board', accessor: 'board' },
          { label: 'Specialization', accessor: 'specialization' },
          { label: 'Join', accessor: 'yoj' },
          { label: 'Pass', accessor: 'yop' },
          { label: 'Percentage', accessor: 'percentage' },
        ]}
        loading={academicLoading}
        actions={[
          {
            label: '✏️',
            onClick: row => {
              setDefaultAcademicValues(row as typeof defaultAcademicData);
              setType('ACADEMIC');
              setMode('EDIT');
              setIsOpen(true);
            },
          },
          {
            label: '🗑',
            onClick: row => {
              setDefaultAcademicValues(row as typeof defaultAcademicData);
              setType('ACADEMIC');
              setMode('DELETE');
              setIsOpen(true);
            },
          },
        ]}
      />
      <View style={styles.hr} />
      {/* Gap Details Section */}
      <View style={styles.headAction}>
        <Text style={styles.sectionTitle}>Gap Details (if any)</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setType('GAPS');
            setMode('ADD');
            setDefaultGapsValues(defaultGapsData);
            setIsOpen(true);
          }}
        >
          <Text style={styles.addButtonText}>+ Add Gap</Text>
        </TouchableOpacity>
      </View>

      <DataTable
        fetchData={fetchGapFromServer}
        columns={[
          { label: 'ID', accessor: 'id' },
          { label: 'After Qualification', accessor: 'afterQualification' },
          { label: 'Start', accessor: 'startYear' },
          { label: 'End', accessor: 'endYear' },
          { label: 'Reason', accessor: 'reason' },
        ]}
        loading={gapLoading}
        actions={[
          {
            label: '✏️',
            onClick: row => {
              setDefaultGapsValues(row as typeof defaultGapsData);
              setType('GAPS');
              setMode('EDIT');
              setIsOpen(true);
            },
          },
          {
            label: '🗑',
            onClick: row => {
              setDefaultGapsValues(row as typeof defaultGapsData);
              setType('GAPS');
              setMode('DELETE');
              setIsOpen(true);
            },
          },
        ]}
      />

      {/* Modals */}
      <GapManipulate
        isOpen={isOpen && type === 'GAPS'}
        onClose={() => {
          setIsOpen(false);
          setDefaultGapsValues(defaultGapsData);
        }}
        defaultValues={defaultGapsValues}
        mode={mode}
        onSubmitHandler={data => {
          handleGapSubmit(data as Partial<IGap>);
        }}
      />

      <AcademicManipulate
        isOpen={isOpen && type === 'ACADEMIC'}
        onClose={() => {
          setIsOpen(false);
          setDefaultAcademicValues(defaultAcademicData);
        }}
        defaultValues={defaultAcademicValues}
        mode={mode}
        onSubmitHandler={(data: Partial<IAcademic>) => {
          handleAcademicSubmit(data);
        }}
      />

      <DeleteDialog
        isOpen={isOpen && mode === 'DELETE'}
        onClose={() => {
          setIsOpen(false);
          if (type === 'ACADEMIC') {
            setDefaultAcademicValues(defaultAcademicData);
          } else {
            setDefaultGapsValues(defaultGapsData);
          }
        }}
        onConfirm={handleDelete}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#ffffff',
  },
  header2: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333333',
    borderBottomWidth: 3,
    borderBottomColor: '#FA8C39',
    paddingBottom: 8,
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
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },
  addButton: {
    backgroundColor: '#FA8C39',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  tableContainer: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    marginBottom: 20,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD',
  },
  headerText: {
    flex: 1,
    fontWeight: '600',
    fontSize: 14,
    color: '#333333',
  },
  tableRow: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    alignItems: 'center',
  },
  cellText: {
    flex: 1,
    fontSize: 14,
    color: '#666666',
  },
  actionsContainer: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-around',
  },
  actionButton: {
    padding: 4,
  },
  actionText: {
    fontSize: 16,
  },
  noDataContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    marginBottom: 20,
  },
  noDataText: {
    fontSize: 16,
    color: '#666666',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 12,
  },
  navButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#FA8C39',
  },
  secondaryButton: {
    backgroundColor: '#6C757D',
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AcademicDetails;
