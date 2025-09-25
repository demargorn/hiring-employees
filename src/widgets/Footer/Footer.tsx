import { useDispatch } from 'react-redux';
import cn from 'classnames';
import type { TypeDispatch } from '@/app/store/store';
import { filtersActions } from '@/app/store/slices/filters.slice';
import styles from '@/pages/Vacancies/Vacancies.module.css';

interface IFooterProps {
   totalPages: number;
   currentPage: number;
}

const Footer = (props: IFooterProps) => {
   const dispatch = useDispatch<TypeDispatch>();

   /** красиво показываем/прячем счетчик страниц */
   function getPages() {
      if (props.totalPages <= 10) {
         /** если страниц мало — показываем все */
         return Array.from({ length: props.totalPages }, (_, i) => i + 1);
      }

      const pages: Array<number | string> = [];

      /** первые пять страниц */
      pages.push(1, 2, 3, 4, 5);

      if (props.currentPage > 5) {
         pages.push('...');
      }

      if (props.currentPage > 5 && props.currentPage < props.totalPages - 4) {
         pages.push(props.currentPage);
      }

      if (props.currentPage < props.totalPages - 4) {
         pages.push('...');
      }

      /** последние пять страниц */
      pages.push(props.totalPages - 4, props.totalPages - 3, props.totalPages - 2, props.totalPages - 1, props.totalPages);

      return pages;
   }

   const viewPages = getPages();

   return (
      <footer className={styles.footer}>
         <button className={props.currentPage === 1 ? styles.btn_hidden : styles.previous_page} onClick={() => dispatch(filtersActions.setPage(props.currentPage === 1 ? 1 : props.currentPage - 1))}>
            <img src="/imgs/vacancies/chevron-left.svg" alt="previous page" className={styles.btn_img} />
         </button>

         <div className={styles.pagination_btns}>
            {viewPages.map((page, idx) =>
               typeof page === 'number' ? (
                  <button
                     key={idx}
                     className={props.currentPage === page ? cn(styles.page_number, styles.page_number__active) : styles.page_number}
                     onClick={() => dispatch(filtersActions.setPage(page))}
                     disabled={props.currentPage === page}
                  >
                     {page}
                  </button>
               ) : (
                  <span key={idx} className={styles.ellipsis}>
                     {page}
                  </span>
               )
            )}
         </div>

         <button
            className={props.currentPage === props.totalPages ? styles.btn_hidden : styles.next_page}
            onClick={() => dispatch(filtersActions.setPage(props.currentPage === props.totalPages ? props.totalPages : props.currentPage + 1))}
         >
            <img src="/imgs/vacancies/chevron-right.svg" alt="next page" className={styles.btn_img} />
         </button>
      </footer>
   );
};

export default Footer;
