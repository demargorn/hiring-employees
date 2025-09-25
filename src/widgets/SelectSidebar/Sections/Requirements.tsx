import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { TypeDispatch, TypeRootState } from '@/app/store/store';
import { vacanciesActions } from '@/app/store/slices/vacancies.slice';
import { skills } from '@/shared/utilities/skills';
import type { ISkill } from '@/app/types/types';
import MultiSelect from '@/shared/components/MultiSelect/MultiSelect';
import styles from './Sections.module.css';

/** Создание новой вакансии. Требования к кандидату */

const Requirements = () => {
   const { vacancy } = useSelector((state: TypeRootState) => state.vacancies);
   const [skillsArr, setSkillsArr] = useState<Array<ISkill>>([]); /** список навыков */
   const [selectedSkills, setSelectedSkills] = useState<Array<string>>([]); /** список выбранных навыков */
   const dispatch = useDispatch<TypeDispatch>();

   const handleSelectionChange = (newOptions: Array<string>) => setSelectedSkills(newOptions);

   useEffect(() => {
      setSkillsArr(skills);
   }, []);

   return (
      <article className={styles.container}>
         <h2 className={styles.heading} style={{ marginBottom: '32px' }}>
            Требование к кандидату
         </h2>

         <div className={styles.skills_container}>
            <label htmlFor="skills" className={styles.input_label}>
               Навыки
            </label>
            <div id="skills" className={styles.multiselect_container}>
               <MultiSelect skills={skillsArr.map((skill) => skill.data.title)} selectedSkills={selectedSkills} onSelectionChange={handleSelectionChange} />
            </div>
         </div>

         <div className={styles.education_container}>
            <label htmlFor="education" className={styles.input_label}>
               Образование
            </label>
            <select
               id="education"
               name="education"
               value={vacancy.education}
               className={styles.select_status}
               onChange={({ target }) => dispatch(vacanciesActions.updateField({ field: 'education', value: target.value }))}
            >
               <option value="" defaultChecked hidden>
                  Выберите
               </option>
               <option value="высшее">Высшее</option>
               <option value="среднее профессиональное">Среднее профессиональное</option>
               <option value="не имеет значения">Не имеет значения</option>
            </select>
         </div>

         <div className={styles.experience_container}>
            <label htmlFor="experience_required" className={styles.input_label}>
               Требуемый опыт работы
            </label>
            <select
               id="experience_required"
               name="experience_required"
               value={vacancy.experience_required}
               className={styles.select_status}
               onChange={({ target }) => dispatch(vacanciesActions.updateField({ field: 'experience_required', value: target.value }))}
            >
               <option value="" defaultChecked hidden>
                  Выберите
               </option>
               <option value="без опыта">Без опыта</option>
               <option value="1 - 3 года">1 - 3 года</option>
               <option value="3 - 6 лет">3 - 6 лет</option>
               <option value="более 6 лет">более 6 лет</option>
            </select>
         </div>
      </article>
   );
};

export default Requirements;
