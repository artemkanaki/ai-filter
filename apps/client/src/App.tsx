import { useState } from 'react';
import './App.css';
import axios from 'axios';
import { type IPersonnelFilter, type IPerson, type ISearchResponse, type IFieldFilter } from './interfaces';


function App() {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<IPerson[]>([]);
  const [totalResultsCount, setTotalResultsCount] = useState(0);
  const [_filter, setFilter] = useState<IPersonnelFilter>({});

  const [departmentText, setDepartmentText] = useState('');
  const [roleText, setRoleText] = useState('');
  const [seniorityText, setSeniorityText] = useState('');
  const [hireYearText, setHireYearText] = useState('');
  const [salaryText, setSalaryText] = useState('');
  const [skillsText, setSkillsText] = useState('');

  const onSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
  };

  const buildFilterExplanation = (filter: IFieldFilter): string => {
    if (filter.$eq !== undefined) {
      return ` = ${ filter.$eq }`;
    }
    if (filter.$in !== undefined) {
      return ` in [${ filter.$in.join(', ') }]`;
    }
    if (filter.$all !== undefined) {
      return ` includes all [${ filter.$all.join(', ') }]`;
    }

    if (filter.$gte !== undefined && filter.$lte !== undefined) {
      return ` between ${ filter.$gte } and ${ filter.$lte }`;
    }
    if (filter.$gte !== undefined) {
      return ` >= ${ filter.$gte }`;
    }
    if (filter.$lte !== undefined) {
      return ` <= ${ filter.$lte }`;
    }

    return '';
  };

  const onSearchClick = async () => {
    console.log('Search clicked with query:', search);

    const resetSearch = search.toLowerCase().includes('reset') ? 'true' : 'false';

    const response = await axios.get<ISearchResponse>(`http://localhost:3000/search?query=${ search }&reset=${ resetSearch }`);

    setFilter(response.data.filter);
    setResults(response.data.results);
    setTotalResultsCount(response.data.totalResultsCount);
    setDepartmentText(buildFilterExplanation(response.data.filter.department || {}));
    setRoleText(buildFilterExplanation(response.data.filter.role || {}));
    setSeniorityText(buildFilterExplanation(response.data.filter.seniority || {}));
    setHireYearText(buildFilterExplanation(response.data.filter.hireYear || {}));
    setSalaryText(buildFilterExplanation(response.data.filter.salary || {}));
    setSkillsText(buildFilterExplanation(response.data.filter.skills || {}));
  };

  return (
    <>
      <div className="search-bar">
        <input type="text" className="search" value={ search } onChange={ onSearchChange }/>
        <button onClick={ onSearchClick }>Search</button>
      </div>
      <>
        <h3>Current filter:</h3>
        <>
          { departmentText ? <p>Dept { departmentText }</p> : null }
        </>
        <>
          { roleText ? <p>Role { roleText }</p> : null }
        </>
        <>
          { seniorityText ? <p>Seniority { seniorityText }</p> : null }
        </>
        <>
          { hireYearText ? <p>Hire Year { hireYearText }</p> : null }
        </>
        <>
          { salaryText ? <p>Salary { salaryText }</p> : null }
        </>
        <>
          { skillsText ? <p>Skills { skillsText }</p> : null }
        </>
      </>
      <h2>Found { totalResultsCount } records:</h2>
      {
        results.length
          ? <div className="results">
            { results.map((result, index) => (
              <div className="person-record" key={ index }>
                <p className="person-record-title">
                  { result.firstName } { result.lastName } - { result.title }
                </p>
                <p className="person-record-details">
                  <span>Role</span>: { result.role }
                </p>
                <p className="person-record-details">
                  <span>Department</span>: { result.department }
                </p>
                <p className="person-record-details">
                  <span>Seniority</span>: { result.seniority }
                </p>
                <p className="person-record-details">
                  <span>Hire Year</span>: { result.hireYear }
                </p>
                <p className="person-record-details">
                  <span>Salary</span>: ${ result.salary }
                </p>
                <p className="person-record-details">
                  <span>Skills</span>: { result.skills.join(', ') }
                </p>
              </div>

            )) }
          </div>
          : null
      }

    </>
  );
}

export default App;
