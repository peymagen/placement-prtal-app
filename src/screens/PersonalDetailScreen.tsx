import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
  Platform,
  TextInput,
  Switch,
  Modal,
  FlatList,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useSelector } from 'react-redux';
import { launchImageLibrary } from 'react-native-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';

// Import your types and services
import type { RootState } from '../store/store';
import {
  BloodGroup,
  Branch,
  BranchOptions,
  Gender,
  GenderOptions,
  objectToFormDatav2,
} from '../globalValue';
import {
  useGetStudentDetailByIdQuery,
  usePatchStudentProfileMutation,
} from '../store/services/studentdetail.api';
import { useGetParentByIdQuery } from '../store/services/parent.api';
import { useGetAddressByIdQuery } from '../store/services/address.api';
import {
  IAddress,
  IParent,
  IPersonalDetailsFormData,
  IUser,
} from '../types/type';
import { useFocusEffect } from '@react-navigation/native';

const CustomInput = ({ label, error, required, ...props }: any) => (
  <View style={styles.inputContainer}>
    <Text style={styles.label}>
      {label} {required && <Text style={styles.required}>*</Text>}
    </Text>
    <TextInput
      style={[styles.input, error && styles.inputError]}
      placeholderTextColor="#999"
      {...props}
    />
    {error && <Text style={styles.errorText}>{error}</Text>}
  </View>
);
const CustomTextarea = ({ label, error, required, ...props }: any) => (
  <View style={styles.textareaContainer}>
    <Text style={styles.label}>
      {label} {required && <Text style={styles.required}>*</Text>}
    </Text>
    <TextInput
      style={[styles.textarea, error && styles.inputError]}
      multiline
      numberOfLines={4}
      textAlignVertical="top"
      placeholderTextColor="#999"
      {...props}
    />
    {error && <Text style={styles.errorText}>{error}</Text>}
  </View>
);

const CustomSelect = ({
  label,
  value,
  onValueChange,
  error,
  required,
}: any) => (
  <View style={styles.inputContainer}>
    <Text style={styles.label}>
      {label} {required && <Text style={styles.required}>*</Text>}
    </Text>
    <TouchableOpacity
      style={[styles.select, error && styles.inputError]}
      onPress={onValueChange}
    >
      <Text style={value ? styles.selectText : styles.selectPlaceholder}>
        {value || `Select ${label}`}
      </Text>
    </TouchableOpacity>
    {error && <Text style={styles.errorText}>{error}</Text>}
  </View>
);

const CustomCheckbox = ({ label, value, onValueChange }: any) => (
  <View style={styles.checkboxContainer}>
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: '#767577', true: '#81b0ff' }}
      thumbColor={value ? '#fa8c39' : '#f4f3f4'}
    />
    <Text style={styles.checkboxLabel}>{label}</Text>
  </View>
);

const SelectModal = ({ visible, onClose, onSelect, items, title }: any) => (
  <Modal visible={visible} animationType="slide" transparent>
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <Text style={styles.modalTitle}>{title}</Text>
        <FlatList
          data={items}
          keyExtractor={item => item.value}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                onSelect(item.value);
                onClose();
              }}
            >
              <Text style={styles.modalItemText}>{item.label}</Text>
            </TouchableOpacity>
          )}
        />
        <TouchableOpacity style={styles.modalClose} onPress={onClose}>
          <Text style={styles.modalCloseText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);
type RNFile = {
  uri: string;
  type: string;
  name: string;
};
type WithImage<T> = T & { image?: File | string | RNFile | null };

const PersonalDetails = () => {
  const today = new Date();
  const sixteenYearsAgo = new Date(
    today.getFullYear() - 16,
    today.getMonth(),
    today.getDate(),
  );

  const user = useSelector((state: RootState) => state.auth.user) as IUser;

  const {
    data: detailData,
    isLoading: detailLoading,
    refetch: refetchDetail,
  } = useGetStudentDetailByIdQuery(user?.id);

  const {
    data: parentData,
    isLoading: parentLoading,
    refetch: refetchParent,
  } = useGetParentByIdQuery(user.id);

  const {
    data: addressData,
    isLoading: addressLoading,
    refetch: refetchAddress,
  } = useGetAddressByIdQuery(user.id);

  useFocusEffect(
    useCallback(() => {
      refetchDetail();
      refetchParent();
      refetchAddress();
    }, [refetchDetail, refetchParent, refetchAddress]),
  );

  const [updateStudent] = usePatchStudentProfileMutation();
  const [image, setProfilePic] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showGenderPicker, setShowGenderPicker] = useState(false);
  const [showBloodGroupPicker, setShowBloodGroupPicker] = useState(false);
  const [showBranchPicker, setShowBranchPicker] = useState(false);

  // Validation Schema (same as before)
  const schema: yup.ObjectSchema<IPersonalDetailsFormData> = yup
    .object()
    .shape({
      name: yup.string().required('Full name is required'),
      rollNo: yup.string().required('Roll number is required'),
      userId: yup.number(),
      email: yup.string().email('Invalid email').required('Email is required'),
      phone: yup
        .string()
        .matches(/^[0-9]{10}$/, 'Invalid phone number')
        .required(),
      objective: yup.string().required('Objective is required'),
      admissionYear: yup
        .number()
        .required('Admission year is required')
        .min(
          today.getFullYear() - 10,
          `Admission year cannot be before ${today.getFullYear() - 10}`,
        )
        .max(
          today.getFullYear(),
          `Admission year cannot be after ${today.getFullYear()}`,
        ),
      passingYear: yup
        .number()
        .required('Passing year is required')
        .min(
          today.getFullYear(),
          `Passing year cannot be before ${today.getFullYear()}`,
        )
        .max(
          today.getFullYear() + 10,
          `Passing year cannot be after ${today.getFullYear() + 10}`,
        ),
      semester: yup
        .number()
        .required('Semester is required')
        .min(1, `Semester cannot be before 1`)
        .max(8, `Semester cannot be after 8`),
      degree: yup.string().required('Degree is required'),
      branch: yup
        .string()
        .oneOf(BranchOptions, 'Invalid Branch')
        .required('Branch is required'),
      dob: yup
        .string()
        .required('Date of birth is required')
        .matches(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
      gender: yup
        .string()
        .oneOf(GenderOptions, 'Invalid Gender')
        .required('Gender is required'),
      bloodGroup: yup.string().required('Blood group is required'),
      fatherName: yup.string().required("Father's name is required"),
      fatherOccupation: yup.string().optional(),
      fatherPhone: yup
        .string()
        .matches(/^[0-9]{10}$/, 'Invalid phone number')
        .required(),
      motherName: yup.string().required("Mother's name is required"),
      motherOccupation: yup.string().optional(),
      motherPhone: yup
        .string()
        .nullable()
        .transform(value => (value === '' ? undefined : value))
        .matches(/^[0-9]{10}$/, 'Invalid phone number')
        .notRequired(),
      permanentAddress: yup.object().shape({
        line1: yup.string().required('Address line is required'),
        city: yup.string().required('City is required'),
        state: yup.string().required('State is required'),
        country: yup.string().required('Country is required'),
        pincode: yup
          .string()
          .matches(/^\d{6}$/, 'Invalid pincode')
          .required('Pincode is required'),
      }),
      sameAsPermanent: yup.boolean().default(false),
      correspondenceAddress: yup
        .object({
          line1: yup.string().when('sameAsPermanent', {
            is: false,
            then: s => s.required('Address line is required'),
            otherwise: s => s.optional(),
          }),
          city: yup.string().when('sameAsPermanent', {
            is: false,
            then: s => s.required('City is required'),
            otherwise: s => s.optional(),
          }),
          state: yup.string().when('sameAsPermanent', {
            is: false,
            then: s => s.required('State is required'),
            otherwise: s => s.optional(),
          }),
          country: yup.string().when('sameAsPermanent', {
            is: false,
            then: s => s.required('Country is required'),
            otherwise: s => s.optional(),
          }),
          pincode: yup.string().when('sameAsPermanent', {
            is: false,
            then: s =>
              s
                .required('Pincode is required')
                .matches(/^\d{6}$/, 'Invalid pincode'),
            otherwise: s => s.optional(),
          }),
        })
        .default({}),
    });

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (user?.id) setValue('userId', user.id);
  }, [user.id, setValue]);

  useEffect(() => {
    const defaultValues: IPersonalDetailsFormData = {
      ...user,
      ...detailData?.data,
    };

    if (!detailLoading && !parentLoading && !addressLoading) {
      if (parentData?.data) {
        parentData.data.map((parent: IParent) => {
          const relationNameKey =
            `${parent.relation}Name` as keyof IPersonalDetailsFormData;
          const relationOccupationKey =
            `${parent.relation}Occupation` as keyof IPersonalDetailsFormData;
          const relationPhoneKey =
            `${parent.relation}Phone` as keyof IPersonalDetailsFormData;
          (defaultValues[relationNameKey] as string) = parent.name;
          (defaultValues[relationOccupationKey] as string) = parent.occupation;
          (defaultValues[relationPhoneKey] as string) = parent.phone;
        });
      }

      if (addressData?.data) {
        defaultValues.permanentAddress = {
          ...addressData.data.filter(
            (d: IAddress) => d.type === 'PERMANENT',
          )[0],
        };
        defaultValues.correspondenceAddress = {
          ...addressData.data.filter((d: IAddress) => d.type === 'CURRENT')[0],
        };
        if (
          defaultValues?.correspondenceAddress &&
          defaultValues.permanentAddress.line1 ===
            defaultValues?.correspondenceAddress.line1 &&
          defaultValues.permanentAddress.pincode ===
            defaultValues?.correspondenceAddress.pincode
        ) {
          defaultValues.sameAsPermanent = true;
        }
      }
    }
    reset(defaultValues);
  }, [
    user,
    detailData,
    detailLoading,
    parentData,
    parentLoading,
    addressData,
    addressLoading,
    reset,
  ]);

  const sameAsPermanent = watch('sameAsPermanent');
  const permanentAddress = watch('permanentAddress');

  useEffect(() => {
    if (sameAsPermanent) {
      setValue('correspondenceAddress', permanentAddress);
    }
  }, [sameAsPermanent, permanentAddress, setValue]);

  const handleImagePick = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        includeBase64: false,
        maxHeight: 200,
        maxWidth: 200,
      },
      response => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          console.log('ImagePicker Error: ', response.errorMessage);
        } else if (response.assets && response.assets[0]) {
          setProfilePic(response.assets[0].uri || null);
        }
      },
    );
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const formattedDate = selectedDate.toISOString().split('T')[0];
      setValue('dob', formattedDate);
    }
  };

  const onSubmit = async (data: IPersonalDetailsFormData) => {
    try {
      console.log('ON SUBMIT CALLED');

      const d: WithImage<IPersonalDetailsFormData> = data;
      if (user?.id) {
        d.userId = user.id;
      }
      if (image) {
        d.image = {
          uri: image,
          type: 'image/jpeg',
          name: `profile_${user.id}.jpg`,
        };
      }
      const payload = objectToFormDatav2(d);
      console.log(payload);
      const res = await updateStudent({
        updatedStudentDetail: payload,
        id: user.id,
      }).unwrap();
      console.log('Profile updated successfully', res);
      if (res.success) {
      } else {
        Alert.alert('Success', 'Profile updated successfully!');
      }
    } catch (error: any) {
      console.log('❌ Status:', error);
      console.log('❌ Full Error:', JSON.stringify(error, null, 2));
      Alert.alert('Error', error.data.message || 'Failed to update profile.');
    }
  };

  if (detailLoading || parentLoading || addressLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.form}>
        <Text style={styles.header2}>Personal Details</Text>

        <View style={styles.flexSections}>
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Basic Information</Text>
            <View style={styles.formGrid}>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, value } }) => (
                  <CustomInput
                    label="Full Name"
                    value={value}
                    onChangeText={onChange}
                    error={errors.name?.message}
                    required
                  />
                )}
              />

              <Controller
                control={control}
                name="rollNo"
                render={({ field: { onChange, value } }) => (
                  <CustomInput
                    label="Roll Number"
                    value={value}
                    onChangeText={onChange}
                    error={errors.rollNo?.message}
                    required
                  />
                )}
              />

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <CustomInput
                    label="Email"
                    value={value}
                    onChangeText={onChange}
                    error={errors.email?.message}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    required
                  />
                )}
              />

              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, value } }) => (
                  <CustomInput
                    label="Phone"
                    value={value}
                    onChangeText={onChange}
                    error={errors.phone?.message}
                    keyboardType="phone-pad"
                    required
                  />
                )}
              />

              <Controller
                control={control}
                name="dob"
                render={({ field: { value } }) => (
                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>
                      Date of Birth <Text style={styles.required}>*</Text>
                    </Text>
                    <TouchableOpacity
                      style={[styles.select, errors.dob && styles.inputError]}
                      onPress={() => setShowDatePicker(true)}
                    >
                      <Text
                        style={
                          value ? styles.selectText : styles.selectPlaceholder
                        }
                      >
                        {value || 'Select Date of Birth'}
                      </Text>
                    </TouchableOpacity>
                    {errors.dob?.message && (
                      <Text style={styles.errorText}>{errors.dob.message}</Text>
                    )}
                  </View>
                )}
              />

              <Controller
                control={control}
                name="gender"
                render={({ field: { value } }) => (
                  <CustomSelect
                    label="Gender"
                    value={value ? Gender[value as keyof typeof Gender] : ''}
                    onValueChange={() => setShowGenderPicker(true)}
                    error={errors.gender?.message}
                    required
                  />
                )}
              />

              <Controller
                control={control}
                name="bloodGroup"
                render={({ field: { value } }) => (
                  <CustomSelect
                    label="Blood Group"
                    value={value}
                    onValueChange={() => setShowBloodGroupPicker(true)}
                    error={errors.bloodGroup?.message}
                    required
                  />
                )}
              />

              <Controller
                control={control}
                name="admissionYear"
                render={({ field: { onChange, value } }) => (
                  <CustomInput
                    label="Admission Year"
                    value={value?.toString()}
                    onChangeText={onChange}
                    error={errors.admissionYear?.message}
                    keyboardType="numeric"
                    required
                  />
                )}
              />

              <Controller
                control={control}
                name="passingYear"
                render={({ field: { onChange, value } }) => (
                  <CustomInput
                    label="Passing Year"
                    value={value?.toString()}
                    onChangeText={onChange}
                    error={errors.passingYear?.message}
                    keyboardType="numeric"
                    required
                  />
                )}
              />

              <Controller
                control={control}
                name="semester"
                render={({ field: { onChange, value } }) => (
                  <CustomInput
                    label="Semester"
                    value={value?.toString()}
                    onChangeText={onChange}
                    error={errors.semester?.message}
                    keyboardType="numeric"
                    required
                  />
                )}
              />

              <Controller
                control={control}
                name="degree"
                render={({ field: { onChange, value } }) => (
                  <CustomInput
                    label="Degree"
                    value={value}
                    onChangeText={onChange}
                    error={errors.degree?.message}
                    required
                  />
                )}
              />

              <Controller
                control={control}
                name="branch"
                render={({ field: { value } }) => (
                  <CustomSelect
                    label="Branch"
                    value={value ? Branch[value as keyof typeof Branch] : ''}
                    onValueChange={() => setShowBranchPicker(true)}
                    error={errors.branch?.message}
                    required
                  />
                )}
              />
            </View>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Profile Picture</Text>
            <TouchableOpacity style={styles.dropzone} onPress={handleImagePick}>
              {image ? (
                <Image source={{ uri: image }} style={styles.profileImage} />
              ) : (
                <View style={styles.placeholderContainer}>
                  <Text style={styles.dropzoneText}>
                    Tap to select profile picture
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Career Objective</Text>
          <Controller
            control={control}
            name="objective"
            render={({ field: { onChange, value } }) => (
              <CustomTextarea
                label="Objective"
                value={value}
                onChangeText={onChange}
                error={errors.objective?.message}
                required
              />
            )}
          />
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Parents Details</Text>
          <View style={styles.formGrid}>
            <Controller
              control={control}
              name="fatherName"
              render={({ field: { onChange, value } }) => (
                <CustomInput
                  label="Father's Name"
                  value={value}
                  onChangeText={onChange}
                  error={errors.fatherName?.message}
                  required
                />
              )}
            />

            <Controller
              control={control}
              name="fatherOccupation"
              render={({ field: { onChange, value } }) => (
                <CustomInput
                  label="Father's Occupation"
                  value={value}
                  onChangeText={onChange}
                  error={errors.fatherOccupation?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="fatherPhone"
              render={({ field: { onChange, value } }) => (
                <CustomInput
                  label="Father's Phone"
                  value={value}
                  onChangeText={onChange}
                  error={errors.fatherPhone?.message}
                  keyboardType="phone-pad"
                  required
                />
              )}
            />

            <Controller
              control={control}
              name="motherName"
              render={({ field: { onChange, value } }) => (
                <CustomInput
                  label="Mother's Name"
                  value={value}
                  onChangeText={onChange}
                  error={errors.motherName?.message}
                  required
                />
              )}
            />

            <Controller
              control={control}
              name="motherOccupation"
              render={({ field: { onChange, value } }) => (
                <CustomInput
                  label="Mother's Occupation"
                  value={value}
                  onChangeText={onChange}
                  error={errors.motherOccupation?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="motherPhone"
              render={({ field: { onChange, value } }) => (
                <CustomInput
                  label="Mother's Phone"
                  value={value}
                  onChangeText={onChange}
                  error={errors.motherPhone?.message}
                  keyboardType="phone-pad"
                />
              )}
            />
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Address Details</Text>

          <Controller
            control={control}
            name="sameAsPermanent"
            render={({ field: { onChange, value } }) => (
              <CustomCheckbox
                label="Correspondence address same as permanent"
                value={value}
                onValueChange={onChange}
              />
            )}
          />

          <Text style={styles.subsectionTitle}>Permanent Address</Text>
          <View style={styles.formGrid}>
            <Controller
              control={control}
              name="permanentAddress.line1"
              render={({ field: { onChange, value } }) => (
                <CustomInput
                  label="Address Line 1"
                  value={value}
                  onChangeText={onChange}
                  error={errors.permanentAddress?.line1?.message}
                  required
                />
              )}
            />

            <Controller
              control={control}
              name="permanentAddress.city"
              render={({ field: { onChange, value } }) => (
                <CustomInput
                  label="City"
                  value={value}
                  onChangeText={onChange}
                  error={errors.permanentAddress?.city?.message}
                  required
                />
              )}
            />

            <Controller
              control={control}
              name="permanentAddress.state"
              render={({ field: { onChange, value } }) => (
                <CustomInput
                  label="State"
                  value={value}
                  onChangeText={onChange}
                  error={errors.permanentAddress?.state?.message}
                  required
                />
              )}
            />

            <Controller
              control={control}
              name="permanentAddress.country"
              render={({ field: { onChange, value } }) => (
                <CustomInput
                  label="Country"
                  value={value}
                  onChangeText={onChange}
                  error={errors.permanentAddress?.country?.message}
                  required
                />
              )}
            />

            <Controller
              control={control}
              name="permanentAddress.pincode"
              render={({ field: { onChange, value } }) => (
                <CustomInput
                  label="Pincode"
                  value={value}
                  onChangeText={onChange}
                  error={errors.permanentAddress?.pincode?.message}
                  keyboardType="numeric"
                  required
                />
              )}
            />
          </View>

          {!sameAsPermanent && (
            <>
              <Text style={styles.subsectionTitle}>Correspondence Address</Text>
              <View style={styles.formGrid}>
                <Controller
                  control={control}
                  name="correspondenceAddress.line1"
                  render={({ field: { onChange, value } }) => (
                    <CustomInput
                      label="Address Line 1"
                      value={value}
                      onChangeText={onChange}
                      error={errors.correspondenceAddress?.line1?.message}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="correspondenceAddress.city"
                  render={({ field: { onChange, value } }) => (
                    <CustomInput
                      label="City"
                      value={value}
                      onChangeText={onChange}
                      error={errors.correspondenceAddress?.city?.message}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="correspondenceAddress.state"
                  render={({ field: { onChange, value } }) => (
                    <CustomInput
                      label="State"
                      value={value}
                      onChangeText={onChange}
                      error={errors.correspondenceAddress?.state?.message}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="correspondenceAddress.country"
                  render={({ field: { onChange, value } }) => (
                    <CustomInput
                      label="Country"
                      value={value}
                      onChangeText={onChange}
                      error={errors.correspondenceAddress?.country?.message}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="correspondenceAddress.pincode"
                  render={({ field: { onChange, value } }) => (
                    <CustomInput
                      label="Pincode"
                      value={value}
                      onChangeText={onChange}
                      error={errors.correspondenceAddress?.pincode?.message}
                      keyboardType="numeric"
                    />
                  )}
                />
              </View>
            </>
          )}
        </View>
        <View style={styles.formActions}>
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit(onSubmit)}
          >
            <Text style={styles.submitButtonText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={new Date(watch('dob') || sixteenYearsAgo)}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onDateChange}
          maximumDate={sixteenYearsAgo}
        />
      )}

      <SelectModal
        visible={showGenderPicker}
        onClose={() => setShowGenderPicker(false)}
        onSelect={(value: string) =>
          setValue('gender', value as 'M' | 'F' | 'O')
        }
        items={Object.entries(Gender).map(([key, value]) => ({
          label: value,
          value: key,
        }))}
        title="Select Gender"
      />

      <SelectModal
        visible={showBloodGroupPicker}
        onClose={() => setShowBloodGroupPicker(false)}
        onSelect={(value: string) => setValue('bloodGroup', value)}
        items={Object.values(BloodGroup).map(data => ({
          label: data,
          value: data,
        }))}
        title="Select Blood Group"
      />

      <SelectModal
        visible={showBranchPicker}
        onClose={() => setShowBranchPicker(false)}
        onSelect={(value: string) => setValue('branch', value)}
        items={Object.entries(Branch).map(([key, value]) => ({
          label: value,
          value: key,
        }))}
        title="Select Branch"
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  form: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
  },
  header2: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
    borderBottomWidth: 3,
    borderBottomColor: '#fa8c39',
    paddingBottom: 8,
  },
  formSection: {
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 12,
    color: '#555',
  },
  formGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  flexSections: {
    flexDirection: 'column-reverse',
    gap: 16,
  },
  inputContainer: {
    width: '100%',
    marginBottom: 16,
  },
  textareaContainer: {
    width: '100%',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
    color: '#333',
  },
  required: {
    color: 'red',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textarea: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    minHeight: 100,
  },
  inputError: {
    borderColor: 'red',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 4,
  },
  select: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 12,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  selectText: {
    fontSize: 16,
    color: '#333',
  },
  selectPlaceholder: {
    fontSize: 16,
    color: '#999',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  checkboxLabel: {
    marginLeft: 8,
    fontSize: 16,
    color: '#333',
  },
  dropzone: {
    height: 200,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#ccc',
    borderRadius: 6,
    backgroundColor: '#f9f9f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  placeholderContainer: {
    alignItems: 'center',
  },
  dropzoneText: {
    color: '#555',
    textAlign: 'center',
  },
  formActions: {
    paddingTop: 16,
  },
  submitButton: {
    width: '100%',
    backgroundColor: '#fa8c39',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
    minWidth: 100,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    width: '80%',
    maxHeight: '60%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalItemText: {
    fontSize: 16,
    color: '#333',
  },
  modalClose: {
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  modalCloseText: {
    fontSize: 16,
    color: '#fa8c39',
    fontWeight: '600',
  },
});

export default PersonalDetails;
