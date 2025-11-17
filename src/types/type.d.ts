import { ClassKey, GenderKey } from '../globalValue';

export interface Base {
  id?: number;
  status?: number;
  created_at?: string;
  updated_at?: string;
}

export interface IRNFile {
  uri: string;
  name: string;
  type: string;
  size: number;
}

export interface IUser extends Base {
  username: string;
  email: string;
  role: 'ADMIN' | 'STUDENT' | 'COMPANY';
  password: string;
}

export interface IModulePermissions {
  view: boolean;
  'detail-view': boolean;
  'add-edit': boolean;
  delete: boolean;
}

export interface ILoginFormInputs {
  email: string;
  password: string;
}

export interface IRegisterStudentFormInputs {
  name: string;
  rollNo: string;
  email: string;
  dob: string;
}

export interface IStudentDetail extends Base {
  name: string;
  rollNo: string;
  email?: string;
  image?: string | File | null;
  phone: number;
  objective: string;
  admissionYear: string;
  passingYear: string;
  semester: string;
  degree: string;
  branch: string;
  dob: string;
  gender: string;
  bloodGroup: string;
  userId: number;
}

export interface IAddress extends Base {
  line1: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  type: 'PERMANENT' | 'CURRENT';
  userId: number;
}

export interface IParent extends Base {
  name: string;
  phone: string;
  occupation: string;
  relation: string;
  userId: number;
}

export interface IPersonalDetailsFormData {
  name: string;
  rollNo: string;
  email: string;
  phone: string;
  objective: string;
  admissionYear: number;
  passingYear: number;
  semester: number;
  degree: string;
  branch: string;
  dob: string;
  gender: GenderKey;
  bloodGroup: string;
  fatherName: string;
  sameAsPermanent?: boolean;
  fatherOccupation?: string;
  fatherPhone: string;
  motherName: string;
  motherOccupation?: string;
  motherPhone?: string | null;
  permanentAddress: Partial<IAddress>;
  correspondenceAddress?: Partial<IAddress>;
  userId?: number;
}

export interface IAcademic extends Base {
  class: ClassKey;
  specialization: string;
  institute: string;
  board: string;
  yoj: number;
  yop: number;
  percentage: number;
  userId: number;
  certificate?: IRNFile | string | null;
}

export interface IGap extends Base {
  afterQualification: ClassKey;
  startYear: number;
  endYear: number;
  reason: string;
  userId?: number;
}

export interface IFileUploadData {
  id?: number;
  userId?: number;
  title: string;
  url?: string | null; // Make url accept null
  file?: File | string; // Accept both File and string
}

export interface ICoCurricular extends Base {
  type: string;
  title: string;
  role: string;
  startDate: string;
  endDate: string;
  skill: string;
  description: string;
  userId?: number;
}

export interface IExtraCurricular extends Base {
  description: string;
}

export interface ISkill extends Base {
  type: string;
  name: string;
}

export interface IPositions extends Base {
  name: string;
  position: string;
  startDate: string;
  endDate: string;
  skill: string;
  description: string;
  userId?: number;
}

interface IFile {
  name: string;
  uri: string;
  type?: string;
}

export interface ILinks extends Base {
  userId?: number;
  title: string;
  url?: string | null;
  file?: IFile | null;
}

export interface ICompanyDetailsFormData extends Base {
  name: string;
  logo: string | null;
  url: string | null;
  type: string | null;
  description: string | null;
  estd: string | null;
  size: string | null;
  address: Partial<IAddress>;
}

export interface IHrDetailsFormData {
  name: string;
  position: string;
  phone: string;
  email?: string;
}

export interface IEvent extends Base {
  title: string;
  description: string;
  eventDate: string;
  location: string;
  image: string | File;
  userId?: number;
}

export interface INews extends Base {
  title: string;
  content: string;
  image: string | File;
  userId?: number;
}

export interface ISalaryDetail {
  program: string;
  ctc: string;
  basic: string;
  joiningBonus: string;
  allowance: string;
  other: string;
  jobId: number;
}
export interface ISelectionProcess {
  step: number;
  title: string;
  jobId: number;
}

export interface IEligibleCourse {
  degree: string;
  branch: string;
  jobId: number;
}

export interface IEligibleByMarks {
  name: string;
  marks: number;
  jobId?: number;
}

export interface IJob {
  id?: number;
  title: string;
  description: string;
  type: string;
  designation: string;
  startDate: string;
  endDate: string;
  location: string;
  tentative: number;
  userId: number;
  medialRequirement: string;
}

export interface IResponse {
  total?: number;
  data?: {
    accessToken: string;
    refreshToken: string;
    user?: object;
  };
  message: string;
  success: boolean;
}

export interface DepartmentStat {
  branch: string;
  total: number;
}
export interface IPermissions {
  admin: string;
  company: string;
  dashboard: string;
  job: string;
  student: string;
}

export interface DashboardData {
  stats: {
    totalStudents: number;
    placedStudents: number;
    totalCompanies: number;
    totalJobs: number;
  };
  status: {
    placed: number;
    notPlaced: number;
    inProgress: number;
  };
  department: DepartmentStat[];
  monthly: {
    month: string;
    total: number;
  }[];
}

export interface IDialogProps<T = unknown> {
  isOpen: boolean;
  onClose: () => void;
  defaultValues: Partial<T>;
  mode?: 'ADD' | 'EDIT' | 'DELETE' | 'SETTING';
  onSubmitHandler: (data: Partial<T>) => void;
}

export interface AdminFormData {
  id?: number;
  name: string;
  position: string;
  email: string;
  phone: string;
}

export interface IDeleteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
}
