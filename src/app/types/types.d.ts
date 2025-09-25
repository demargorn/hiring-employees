export type TypeCategory = 'Все вакансии' | 'Активные' | 'Закрытые' | 'На паузе' | 'Черновики';

export type TypeStatus = 'активная' | 'на паузе' | 'черновик' | 'закрыта';

export interface ILoginInfo {
   user_data: {
      user_id: string;
      login: string;
      project_id: string;
      company_id?: string;
   };
   profile_data: {
      profile_id: string;
      first_name: string;
      last_name: string;
      middle_name: string;
   };
   auth_data: {
      access_token: string;
      token_type: string;
   };
   organization_data: {
      account_id: string;
      organizations: Array<string>;
   };
}

export interface ILoginAPIResponse {
   data: Array<ILoginInfo>;
}

export type TypeLoginResponse = AxiosResponse<ILoginAPIResponse>;

export interface IRaidaAPIResponse {
   id: string;
   key: string;
   title: null;
   description: string;
   author: null;
   assignee: null;
   process: {
      id: string;
      key: string;
      name: string;
      description: string;
      teams: [];
      progress_id: string;
      node_id: string;
   };
   status: null;
   custom_fields: {
      cf_client: { last_name: string; first_name: string };
      cf_contact: { phone: string | undefined; email: string; tg: string };
      cf_portfolio: string;
      cf_cv_url: string;
      cf_vacancy_id: string;
   };
   attachments: [];
   created_at: string;
   updated_at: null;
}

export interface IResponses {
   data: Array<IRaidaAPIResponse>;
}

export interface IVacancy {
   id?: string;
   title: string;
   required_employees: number;
   position?: string;
   short_description?: string;
   requirements?: string;
   responsibilities?: string;
   benefits?: string;
   vacancy_status: TypeStatus;

   organization_name?: string;
   organization_uuid?: string;
   teams?: string;
   contact_person_name?: string;
   organization_description?: string;
   contact_person_phone?: string;
   contact_person_email?: string;
   contact_person_tg?: string;

   country?: string;
   region?: string;
   city?: string;
   work_format?: string;
   employment_type?: string;
   employment_basis?: string;
   schedule?: string;
   salary_from?: string;
   salary_to?: string;
   currency?: string;
   taxes?: boolean;
   salary_period?: string;
   frequency?: string;

   skills?: Array<string>;
   education?: string;
   experience_required?: string;

   recruiter_name?: string;
   recruiter_phone?: string;
   recruiter_email?: string;
   recruiter_wa?: string;
   recruiter_tg?: string;

   opened_date?: string;
   deadline_date?: string;
   budget_to?: string;
   responsible?: string;

   vacancy_url?: string;
   vacancy_img?: string;
   preview_img?: string;

   modified_date: string;
   created_date: string;

   checked?: boolean;
   onChange?: (checked: boolean) => void;
}

export interface IVacanciesResponseData {
   detail: {
      code: string;
      message: string;
   };
   data: [
      {
         id: string;
         created_date: string;
         modified_date: string;
         project_id: string;
         account_id: null;
         user_id: null;
         object_type: string;
         object_item: null;
         object_code: null;
         name: null;
         meta: {
            flags: number;
            status: string;
            internal_id: number;
         };
         data: IVacancy;
      }
   ];
}

export type EditPageInfo = {
   section: string;
   info: {
      name: string;
      description: string;
      page: (props: PageProps) => ReactNode;
      nextLink: string;
      prevLink: string;
   };
};

export interface ISkill {
   id: string;
   created_date: string;
   modified_date: string;
   project_id: string;
   account_id: null;
   user_id: null;
   object_type: string;
   object_item: null;
   object_code: string;
   name: null;
   meta: {
      flags: number;
      status: string;
      internal_id: number;
   };
   data: {
      title: string;
   };
}
