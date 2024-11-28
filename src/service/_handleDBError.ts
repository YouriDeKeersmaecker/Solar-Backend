import ServiceError from '../core/serviceError';
const handleDBError = (error: any) => {
  const { code = '', message } = error;

  if (code === 'P2002') {
    switch (true) {
      case message.includes('idx_explorer_name_unique'):
        throw ServiceError.validationFailed(
          'An explorer with this name already exists',
        );
      case message.includes('idx_system_name_unique'):
        throw ServiceError.validationFailed(
          'A system with this name already exists');
      case message.includes('idx_star_name_unique'):
        throw ServiceError.validationFailed(
          'A star with this name already exists',
        );
      case message.includes('idx_planet_name_unique'):
        throw ServiceError.validationFailed(
          'A planet with this name already exists',
        );
      case message.includes('idx_resource_name_unique'):
        throw ServiceError.validationFailed(
          'A resource with this name already exists',
        );
      default:
        throw ServiceError.validationFailed('This item already exists');
    }
  }

  if (code === 'P2025') {
    switch (true) {
      case message.includes('fk_explorer_system'):
        throw ServiceError.notFound('This system does not exist');
      case message.includes('fk_planet_system'):
        throw ServiceError.notFound('This system does not exist');
      case message.includes('fk_star_system'):
        throw ServiceError.notFound('This system does not exist');
      case message.includes('explorer'):
        throw ServiceError.notFound('No explorer with this explorerId exists');        
      case message.includes('star'):
        throw ServiceError.notFound('No star with this starId exists');
      case message.includes('system'):
        throw ServiceError.notFound('No system with this systemId exists');   
      case message.includes('planet'):
        throw ServiceError.notFound('No planet with this planetId exists');
      default:
        throw ServiceError.notFound('This item doesnt exist');

    }
  }

  if (code === 'P2003') {
    switch (true) {
      case message.includes('systemId') && message.includes('explorers'):
        throw ServiceError.conflict(
          'This system is still linked to explorers',
        );
      case message.includes('systemId') && message.includes('stars'):
        throw ServiceError.conflict(
          'This system is still linked to stars',
        );
      case message.includes('systemId') && message.includes('planets'):
        throw ServiceError.conflict(
          'This system is still linked to planets',
        );
        /* case message.includes('planetId') && message.includes('resources'):
        throw ServiceError.conflict(
          'This planet is still linked to resources',
        ); */
      
      default:
        throw ServiceError.conflict('This item is still linked to other entities');
      
    }
  }

  throw error;
};

export default handleDBError;
