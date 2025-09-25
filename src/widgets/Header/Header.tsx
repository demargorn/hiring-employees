import { type ReactNode } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { Breadcrumb } from '@heathmont/moon-core-tw';
import type { TypeDispatch, TypeRootState } from '@/app/store/store';
import { filtersActions } from '@/app/store/slices/filters.slice';
import styles from './Header.module.css';

type TypeHeaderProps = {
   breadcrumbs: Array<ReactNode>;
};

const Header = ({ breadcrumbs }: TypeHeaderProps) => {
   const term = useSelector((s: TypeRootState) => s.filters.term); /** поисковая фраза */
   const dispatch = useDispatch<TypeDispatch>();
   const navigate = useNavigate();

   return (
      <header className={styles.header}>
         <div className={styles.breadcrumbs}>
            <Breadcrumb breadcrumbs={breadcrumbs} />
         </div>

         <div className={styles.header_input_container}>
            <input type="search" value={term} placeholder="Поиск" className={styles.header_input} onChange={({ target }) => dispatch(filtersActions.setTerm(target.value))} />
            <button className={styles.header_button_help} title="справка" onClick={() => navigate('/help')}></button>
         </div>
      </header>
   );
};

export default Header;
